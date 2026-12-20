import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { adminLogin, getDepartments, getStudents, getTeachers, getCourses } from "./lmsApi";
import Spinner from "./Spinner";
import "./AdminMobileOperations.css";

export default function AdminMobileOperations({ user, onLogout }) {
    const navigate = useNavigate();
    const uid = user?.uid;

    const [departments, setDepartments] = useState([]);
    const [students, setStudents] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadData = useCallback(async () => {
        if (!uid) { setLoading(false); return; }
        try {
            setLoading(true);
            setError("");
            await adminLogin(uid);
            const [d, s, t, c] = await Promise.all([
                getDepartments(uid),
                getStudents(uid),
                getTeachers(uid),
                getCourses(uid)
            ]);
            setDepartments(d.departments || []);
            setStudents(s.students || []);
            setTeachers(t.teachers || []);
            setCourses(c.courses || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [uid]);

    useEffect(() => { loadData(); }, [loadData]);

    // ---- Determine which operations are enabled ----
    const hasDepartments = departments.length > 0;
    const hasSemesters = departments.some((d) => (d.semesters || []).length > 0);
    const hasStudents = students.length > 0;
    const hasTeachers = teachers.length > 0;
    const hasCourses = courses.length > 0;

    // Assign Faculty needs at least one teacher AND one course
    const canAssign = hasTeachers && hasCourses;

    // Build the cards list dynamically
    const cards = [];

    // Always show + Department (users need to create first one)
    cards.push({
        key: "department",
        title: "+ Department",
        sub: hasDepartments ? "Add another faculty" : "Create first faculty",
        icon: "🏛"
    });

    // + Student enabled only if department + semester exist
    if (hasSemesters) {
        cards.push({
            key: "student",
            title: "+ Student",
            sub: "Enroll student",
            icon: "🎓"
        });
    }

    // + Teacher enabled only if department + semester exist
    if (hasSemesters) {
        cards.push({
            key: "teacher",
            title: "+ Teacher",
            sub: "Add instructor",
            icon: "👨‍🏫"
        });
    }

    // + Course enabled only if department + semester exist
    if (hasSemesters) {
        cards.push({
            key: "course",
            title: "+ Course",
            sub: "Add subject",
            icon: "📚"
        });
    }

    // Assign Faculty enabled only if teachers + courses exist
    if (canAssign) {
        cards.push({
            key: "assign",
            title: "Assign Faculty",
            sub: "Map teacher to course",
            icon: "🔗",
            fullWidth: true
        });
    }

    if (!uid) {
        return (
            <div className="amo-page">
                <div className="amo-panel" style={{ textAlign: "center", maxWidth: 480, margin: "80px auto" }}>
                    <span className="amo-kicker">RESTRICTED ACCESS</span>
                    <h2>Authentication Required</h2>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="amo-page">
                <Spinner text="Loading operations..." />
            </div>
        );
    }

    return (
        <div className="amo-page">
            <header className="amo-topbar">
                <button
                    type="button"
                    className="amo-back-btn"
                    onClick={() => navigate("/admin")}
                >
                    ← Back to Dashboard
                </button>
                <div className="amo-pill">
                    <span className="amo-dot" />
                    <strong>{user?.name || "Administrator"}</strong>
                </div>
            </header>

            <div className="amo-header">
                <span className="amo-kicker">ADMINISTRATION</span>
                <h2>Academic Operations</h2>
                <p>Select an operation to perform</p>
            </div>

            {error && (
                <div className="amo-toast error">
                    <span>!</span>
                    <p style={{ margin: 0 }}>{error}</p>
                </div>
            )}

            {/* Hint when no semesters exist yet */}
            {!hasSemesters && hasDepartments && (
                <div className="amo-hint">
                    <strong>⚠ Next step:</strong> Add a semester to a department first, then you can add students, teachers, and courses.
                </div>
            )}

            {!hasDepartments && (
                <div className="amo-hint">
                    <strong>⚠ Start here:</strong> Create your first department to unlock other operations.
                </div>
            )}

            <div className="amo-cards">
                {cards.map((card) => (
                    <button
                        key={card.key}
                        type="button"
                        className={`amo-op-card ${card.fullWidth ? "is-full" : ""}`}
                        onClick={() => navigate(`/admin/mobile/crud/${card.key}`)}
                    >
                        <span className="amo-op-card-icon">{card.icon}</span>
                        <strong>{card.title}</strong>
                        <small>{card.sub}</small>
                    </button>
                ))}
            </div>
        </div>
    );
}