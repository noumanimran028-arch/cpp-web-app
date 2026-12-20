import { useEffect, useState, useCallback, useMemo } from "react";
import { getTeacherProfileData, getTeacherDepartments } from "./lmsApi";
import TeacherAssignmentsPage from "./TeacherAssignmentsPage";
import TeacherNotesPage from "./TeacherNotesPage";
import Spinner from "./Spinner";
import "./TeacherDashboard.css";

export default function TeacherDashboard({ user, onLogout }) {
    const uid = user?.uid || "";
    const [profile, setProfile] = useState(null);
    const [departments, setDepartments] = useState([]);
    const [selectedScope, setSelectedScope] = useState({ departmentId: "", semesterId: "" });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activePage, setActivePage] = useState("hub");

    const loadScopeData = useCallback(async () => {
        if (!uid) { setLoading(false); return; }
        try {
            setLoading(true); setError("");
            const [meData, deptData] = await Promise.all([
                getTeacherProfileData(uid),
                getTeacherDepartments(uid)
            ]);
            setProfile(meData.teacher);
            const deptList = deptData.departments || [];
            setDepartments(deptList);

            setSelectedScope((prev) => {
                const defaultDept =
                    deptList.find((d) => String(d.id) === String(prev.departmentId)) ||
                    deptList.find((d) => String(d.id) === String(meData.teacher?.departmentId)) ||
                    deptList[0];
                const deptIdStr = defaultDept ? String(defaultDept.id) : "";
                const semList = defaultDept?.semesters || [];
                const defaultSem =
                    semList.find((s) => String(s.id) === String(prev.semesterId)) ||
                    semList.find((s) => String(s.id) === String(meData.teacher?.semesterId)) ||
                    semList[0];
                return { departmentId: deptIdStr, semesterId: defaultSem ? String(defaultSem.id) : "" };
            });
        } catch (err) { setError(err.message); }
        finally { setLoading(false); }
    }, [uid]);

    useEffect(() => { loadScopeData(); }, [loadScopeData]);

    const selectedDept = useMemo(
        () => departments.find((d) => String(d.id) === String(selectedScope.departmentId)),
        [departments, selectedScope.departmentId]
    );
    const semesters = useMemo(() => selectedDept?.semesters || [], [selectedDept]);
    const selectedSemester = useMemo(
        () => semesters.find((s) => String(s.id) === String(selectedScope.semesterId)),
        [semesters, selectedScope.semesterId]
    );

    if (!uid) {
        return (
            <div className="td-page">
                <div className="td-panel" style={{ textAlign: "center", maxWidth: 480, margin: "80px auto" }}>
                    <h2>Teacher Sign In Required</h2>
                    <p>Please sign in with your registered teacher account.</p>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="td-page">
                <Spinner text="Loading your dashboard..." />
            </div>
        );
    }

    if (activePage === "assignments") {
        return (
            <TeacherAssignmentsPage
                user={user}
                departmentId={selectedScope.departmentId}
                semesterId={selectedScope.semesterId}
                onBackToDashboard={() => { setActivePage("hub"); loadScopeData(); }}
            />
        );
    }

    if (activePage === "notes") {
        return (
            <TeacherNotesPage
                user={user}
                departmentId={selectedScope.departmentId}
                semesterId={selectedScope.semesterId}
                onBackToDashboard={() => { setActivePage("hub"); loadScopeData(); }}
            />
        );
    }

    return (
        <div className="td-page nx-page-enter">
            <header className="td-topbar">
                <div className="td-brand">
                    <div className="td-logo">T</div>
                    <div>
                        <span className="td-kicker">TEACHER PORTAL</span>
                        <h1>Teacher Dashboard</h1>
                    </div>
                </div>
                <div className="td-header-actions">
                    <div className="td-pill">
                        <span className="td-dot" />
                        <strong>{profile?.name || user?.name || "Teacher"}</strong>
                    </div>
                    {onLogout && (
                        <button type="button" className="td-btn-logout" onClick={onLogout}>Logout</button>
                    )}
                </div>
            </header>

            {error && <div className="td-empty">{error}</div>}

            <section className="td-kpis">
                <div className="td-kpi">
                    <span>Department</span>
                    <h3>{selectedDept?.name || "—"}</h3>
                    <small>ID: {selectedDept?.id ?? "—"}</small>
                </div>
                <div className="td-kpi">
                    <span>Semester</span>
                    <h3>{selectedSemester?.name || "—"}</h3>
                    <small>ID: {selectedSemester?.id ?? "—"}</small>
                </div>
                <div className="td-kpi">
                    <span>Status</span>
                    <h3>{loading ? "Loading..." : "Active"}</h3>
                    <small>Session Online</small>
                </div>
                <div className="td-kpi">
                    <span>Role</span>
                    <h3>Teacher</h3>
                    <small>Faculty Member</small>
                </div>
            </section>

            <section className="td-panel" style={{ marginBottom: 20 }}>
                <span className="td-kicker">QUICK ACTIONS</span>
                <h2 style={{ margin: "4px 0 14px" }}>Manage Your Courses</h2>
                <div className="td-quick-actions">
                    <button type="button" className="td-btn-primary" onClick={() => setActivePage("assignments")}>
                        📝 Assignments
                    </button>
                    <button type="button" className="td-btn-primary td-btn-secondary" onClick={() => setActivePage("notes")}>
                        📚 Notes
                    </button>
                </div>
            </section>
        </div>
    );
}