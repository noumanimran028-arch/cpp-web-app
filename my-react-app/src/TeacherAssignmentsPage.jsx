import { useEffect, useState, useCallback, useMemo } from "react";
import {
    getTeacherProfileData,
    getTeacherDepartments,
    uploadAssignment,
    updateAssignment,
    deleteAssignment,
    getAssignments
} from "./lmsApi";
import "./TeacherAssignmentsPage.css";

const EMPTY_FORM = {
    departmentId: "",
    semesterId: "",
    assignmentId: "",
    courseId: "",
    title: "",
    description: "",
    dueDate: ""
};

const isNoteItem = (item) => {
    const rawType = String(item?.entryType || item?.type || "").trim().toLowerCase();
    if (rawType === "note" || rawType === "notes") return true;
    if (rawType === "assignment") return false;

    const desc = String(item?.description || "").trim().toLowerCase();
    if (desc === "lecture notes" || desc === "notes") return true;

    const hasNotes = Boolean(String(item?.notesText || "").trim());
    const hasDueDate = Boolean(String(item?.dueDate || "").trim());
    return hasNotes && !hasDueDate;
};

const getSubmissionsList = (item) => {
    if (Array.isArray(item?.submissions)) return item.submissions;
    if (Array.isArray(item?.solutions)) return item.solutions;
    return [];
};

const getStudentRollNumber = (sub) => {
    const raw =
        sub?.rollNumber ??
        sub?.rollNo ??
        sub?.roll_number ??
        sub?.studentRollNumber ??
        sub?.studentId ??
        "";
    return String(raw).trim();
};

export default function TeacherAssignmentsPage({
    user,
    departmentId = "",
    semesterId = "",
    onBackToDashboard
}) {
    const uid = user?.uid || "";
    const [profile, setProfile] = useState(null);
    const [courses, setCourses] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [items, setItems] = useState([]);

    const [selectedScope, setSelectedScope] = useState({
        departmentId: String(departmentId || ""),
        semesterId: String(semesterId || "")
    });

    const [form, setForm] = useState({
        ...EMPTY_FORM,
        departmentId: String(departmentId || ""),
        semesterId: String(semesterId || "")
    });
    const [editingAssignment, setEditingAssignment] = useState(null);
    const [selectedAssignmentKey, setSelectedAssignmentKey] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const loadAssignmentsData = useCallback(async () => {
        if (!uid) {
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            setError("");
            const [meData, deptData, assignData] = await Promise.all([
                getTeacherProfileData(uid),
                getTeacherDepartments(uid),
                getAssignments(uid).catch(() => ({ assignments: [] }))
            ]);

            setProfile(meData.teacher);
            setCourses(meData.courses || []);
            setItems(assignData.assignments || assignData.items || []);

            const deptList = deptData.departments || [];
            setDepartments(deptList);

            setSelectedScope((prev) => {
                const defaultDept =
                    deptList.find((d) => String(d.id) === String(prev.departmentId)) ||
                    deptList.find((d) => String(d.id) === String(departmentId)) ||
                    deptList.find((d) => String(d.id) === String(meData.teacher?.departmentId)) ||
                    deptList[0];

                const deptIdStr = defaultDept ? String(defaultDept.id) : "";
                const semList = defaultDept?.semesters || [];

                const defaultSem =
                    semList.find((s) => String(s.id) === String(prev.semesterId)) ||
                    semList.find((s) => String(s.id) === String(semesterId)) ||
                    semList.find((s) => String(s.id) === String(meData.teacher?.semesterId)) ||
                    semList[0];

                const semIdStr = defaultSem ? String(defaultSem.id) : "";

                setForm((f) => ({
                    ...f,
                    departmentId: f.departmentId || deptIdStr,
                    semesterId: f.semesterId || semIdStr
                }));

                return { departmentId: deptIdStr, semesterId: semIdStr };
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [uid, departmentId, semesterId]);

    useEffect(() => {
        loadAssignmentsData();
    }, [loadAssignmentsData]);

    const selectedDept = useMemo(
        () => departments.find((d) => String(d.id) === String(selectedScope.departmentId)),
        [departments, selectedScope.departmentId]
    );

    const semesters = useMemo(() => selectedDept?.semesters || [], [selectedDept]);

    const selectedSemester = useMemo(
        () => semesters.find((s) => String(s.id) === String(selectedScope.semesterId)),
        [semesters, selectedScope.semesterId]
    );

    const filteredCourses = useMemo(
        () =>
            courses.filter(
                (c) =>
                    (!selectedScope.departmentId ||
                        String(c.departmentId) === String(selectedScope.departmentId)) &&
                    (!selectedScope.semesterId ||
                        String(c.semesterId) === String(selectedScope.semesterId))
            ),
        [courses, selectedScope.departmentId, selectedScope.semesterId]
    );

    const filteredAssignments = useMemo(
        () =>
            items.filter(
                (a) =>
                    !isNoteItem(a) &&
                    (!selectedScope.departmentId ||
                        String(a.departmentId) === String(selectedScope.departmentId)) &&
                    (!selectedScope.semesterId ||
                        String(a.semesterId) === String(selectedScope.semesterId))
            ),
        [items, selectedScope.departmentId, selectedScope.semesterId]
    );

    const filteredNotesCount = useMemo(
        () =>
            items.filter(
                (n) =>
                    isNoteItem(n) &&
                    (!selectedScope.departmentId ||
                        String(n.departmentId) === String(selectedScope.departmentId)) &&
                    (!selectedScope.semesterId ||
                        String(n.semesterId) === String(selectedScope.semesterId))
            ).length,
        [items, selectedScope.departmentId, selectedScope.semesterId]
    );

    const selectedAssignment = useMemo(
        () =>
            filteredAssignments.find(
                (a) => `${a.departmentId}-${a.semesterId}-${a.id}` === selectedAssignmentKey
            ) || null,
        [filteredAssignments, selectedAssignmentKey]
    );

    function handleScopeDepartmentChange(newDeptId) {
        const nextDept = departments.find((d) => String(d.id) === String(newDeptId));
        const firstSemId = nextDept?.semesters?.[0]?.id ? String(nextDept.semesters[0].id) : "";
        setSelectedScope({ departmentId: newDeptId, semesterId: firstSemId });
        setEditingAssignment(null);
        setSelectedAssignmentKey(null);
        setForm({ ...EMPTY_FORM, departmentId: newDeptId, semesterId: firstSemId });
    }

    function handleScopeSemesterChange(newSemId) {
        setSelectedScope((prev) => ({ ...prev, semesterId: newSemId }));
        setEditingAssignment(null);
        setSelectedAssignmentKey(null);
        setForm({ ...EMPTY_FORM, departmentId: prev.departmentId, semesterId: newSemId });
    }

    function handleOpenAssignmentCard(item) {
        setSelectedAssignmentKey(`${item.departmentId}-${item.semesterId}-${item.id}`);
        setError("");
        setMessage("");
    }

    function handleEditAssignment(item) {
        setEditingAssignment({
            id: item.id,
            departmentId: item.departmentId,
            semesterId: item.semesterId
        });
        setForm({
            departmentId: String(item.departmentId),
            semesterId: String(item.semesterId),
            assignmentId: String(item.id),
            courseId: String(item.courseId || ""),
            title: item.title || "",
            description: item.description || "",
            dueDate: item.dueDate || ""
        });
        setSelectedAssignmentKey(null);
        setError("");
        setMessage("");
    }

    function handleCancelEdit() {
        setEditingAssignment(null);
        setForm({
            ...EMPTY_FORM,
            departmentId: selectedScope.departmentId,
            semesterId: selectedScope.semesterId
        });
    }

    async function handleDeleteAssignment(item) {
        setError("");
        setMessage("");
        try {
            setUploading(true);
            await deleteAssignment(uid, item.id, {
                departmentId: item.departmentId,
                semesterId: item.semesterId
            });
            if (editingAssignment?.id === item.id) handleCancelEdit();
            if (selectedAssignmentKey === `${item.departmentId}-${item.semesterId}-${item.id}`) {
                setSelectedAssignmentKey(null);
            }
            setMessage("Assignment delete ho gayi!");
            await loadAssignmentsData();
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    }

    async function handleUploadAssignment(e) {
        e.preventDefault();
        setError("");
        setMessage("");

        const payload = {
            departmentId: Number(selectedScope.departmentId || form.departmentId),
            semesterId: Number(selectedScope.semesterId || form.semesterId),
            assignmentId: Number(form.assignmentId),
            courseId: Number(form.courseId),
            title: form.title.trim(),
            description: form.description.trim(),
            notesText: "",
            dueDate: form.dueDate,
            entryType: "assignment"
        };

        try {
            setUploading(true);
            if (editingAssignment) {
                await updateAssignment(uid, editingAssignment.id, payload);
                setMessage("Assignment update ho gayi!");
                setEditingAssignment(null);
            } else {
                await uploadAssignment(uid, payload);
                setMessage("Assignment semester mein upload ho gayi!");
            }
            setForm({
                ...EMPTY_FORM,
                departmentId: selectedScope.departmentId,
                semesterId: selectedScope.semesterId
            });
            await loadAssignmentsData();
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    }

    if (!uid) {
        return (
            <div className="nx-auth-guard">
                <div className="nx-guard-card">
                    <span className="nx-badge">RESTRICTED ACCESS</span>
                    <h2>Teacher Sign In Required</h2>
                    <p>Sign in with your registered teacher UID to upload and manage assignments.</p>
                </div>
            </div>
        );
    }

    const selectedSubmissions = getSubmissionsList(selectedAssignment);

    return (
        <div className="nx-dashboard">
            <header className="nx-topbar">
                <div className="nx-brand">
                    <div className="nx-logo-mark">A</div>
                    <div>
                        <span className="nx-kicker">SUBMISSION TASKS</span>
                        <h1>
                            {selectedAssignment
                                ? selectedAssignment.title || "Assignment Details"
                                : "Teacher Assignments Portal"}
                        </h1>
                    </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    {selectedAssignment ? (
                        <button
                            type="button"
                            className="nx-cancel-btn"
                            onClick={() => setSelectedAssignmentKey(null)}
                        >
                            ← Back to Assignments
                        </button>
                    ) : (
                        onBackToDashboard && (
                            <button
                                type="button"
                                className="nx-cancel-btn"
                                onClick={onBackToDashboard}
                            >
                                ← Back to Dashboard
                            </button>
                        )
                    )}
                    <div className="nx-admin-pill">
                        <span className="nx-status-dot" />
                        <div>
                            <strong>{profile?.name || user?.name || "Teacher"}</strong>
                            <small>ID #{profile?.id ?? "—"}</small>
                        </div>
                    </div>
                </div>
            </header>

            {message && (
                <div className="nx-toast nx-toast-success">
                    <span>✓</span>
                    <p>{message}</p>
                </div>
            )}
            {error && (
                <div className="nx-toast nx-toast-error">
                    <span>!</span>
                    <p>{error}</p>
                </div>
            )}

            {loading ? (
                <div className="nx-empty-state">Loading assignments & courses...</div>
            ) : selectedAssignment ? (
                <section className="nx-panel">
                    <div className="nx-panel-header">
                        <div>
                            <span className="nx-section-tag">
                                ASSIGNMENT #{selectedAssignment.id} • {selectedSubmissions.length} Submitted
                            </span>
                            <h2>{selectedAssignment.title}</h2>
                            <p>
                                Course #{selectedAssignment.courseId}
                                {selectedAssignment.dueDate ? ` • Due: ${selectedAssignment.dueDate}` : ""}
                            </p>
                        </div>
                        <div className="nx-card-actions">
                            <button
                                type="button"
                                className="nx-edit-btn"
                                onClick={() => handleEditAssignment(selectedAssignment)}
                                disabled={uploading}
                            >
                                Edit
                            </button>
                            <button
                                type="button"
                                className="nx-danger-btn"
                                onClick={() => handleDeleteAssignment(selectedAssignment)}
                                disabled={uploading}
                            >
                                Delete
                            </button>
                        </div>
                    </div>

                    <div className="nx-record-card" style={{ flexDirection: "column", alignItems: "flex-start", marginBottom: "20px" }}>
                        <h4>Instructions</h4>
                        <p style={{ whiteSpace: "pre-wrap", marginTop: "6px" }}>
                            {selectedAssignment.description || "No description provided."}
                        </p>
                    </div>

                    <h3>Submitted Students ({selectedSubmissions.length})</h3>
                    {selectedSubmissions.length ? (
                        <div className="nx-roster-list">
                            {selectedSubmissions.map((sub, idx) => {
                                const rollNumber = getStudentRollNumber(sub);
                                return (
                                    <div
                                        key={rollNumber || sub.uid || idx}
                                        className="nx-record-card"
                                        style={{ flexDirection: "column", alignItems: "flex-start", gap: "6px" }}
                                    >
                                        <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
                                            <div>
                                                <strong>{sub.studentName || sub.name || "Student"}</strong>
                                                <div style={{ fontSize: "0.875rem", color: "#475569" }}>
                                                    Roll No: {rollNumber || "—"}
                                                </div>
                                            </div>
                                            <span className="nx-id-pill">Roll #{rollNumber || "N/A"}</span>
                                        </div>
                                        <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>
                                            {sub.solutionText || sub.solution || "—"}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="nx-empty-state">Is assignment ko abhi kisi student ne submit nahi kiya.</div>
                    )}
                </section>
            ) : (
                <>
                    <section className="nx-kpi-strip" style={{ marginBottom: "20px" }}>
                        <div className="nx-kpi-card">
                            <span>Department</span>
                            <h3>{selectedDept?.name || "—"}</h3>
                            <small>ID: {selectedDept?.id ?? "—"}</small>
                        </div>
                        <div className="nx-kpi-card">
                            <span>Semester</span>
                            <h3>{selectedSemester?.name || "—"}</h3>
                            <small>ID: {selectedSemester?.id ?? "—"}</small>
                        </div>
                        <div className="nx-kpi-card">
                            <span>Assigned Courses</span>
                            <h3>{filteredCourses.length}</h3>
                            <small>In Selected Semester</small>
                        </div>
                        <div className="nx-kpi-card">
                            <span>Uploaded Notes</span>
                            <h3>{filteredNotesCount}</h3>
                            <small>Read-only for Students</small>
                        </div>
                    </section>

                    <section className="nx-panel" style={{ marginBottom: "20px" }}>
                        <div className="nx-form-row">
                            <div className="nx-field">
                                <label>Department</label>
                                <select
                                    value={selectedScope.departmentId}
                                    onChange={(e) => handleScopeDepartmentChange(e.target.value)}
                                    disabled={Boolean(editingAssignment)}
                                >
                                    <option value="">Select Department</option>
                                    {departments.map((d) => (
                                        <option key={d.id} value={d.id}>{d.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="nx-field">
                                <label>Semester</label>
                                <select
                                    value={selectedScope.semesterId}
                                    onChange={(e) => handleScopeSemesterChange(e.target.value)}
                                    disabled={!selectedScope.departmentId || Boolean(editingAssignment)}
                                >
                                    <option value="">Select Semester</option>
                                    {semesters.map((s) => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </section>

                    <div className="nx-workspace-grid">
                        <section className="nx-panel">
                            <div className="nx-panel-header">
                                <div>
                                    <span className="nx-section-tag">SEMESTER SUBMISSION</span>
                                    <h2>{editingAssignment ? "Edit Assignment" : "Upload Assignment"}</h2>
                                </div>
                                {editingAssignment && (
                                    <button type="button" className="nx-cancel-btn" onClick={handleCancelEdit}>
                                        Cancel Edit
                                    </button>
                                )}
                            </div>

                            <form className="nx-form" onSubmit={handleUploadAssignment}>
                                <div className="nx-form-row">
                                    <div className="nx-field">
                                        <label>Assignment ID</label>
                                        <input
                                            type="number"
                                            value={form.assignmentId}
                                            onChange={(e) => setForm({ ...form, assignmentId: e.target.value })}
                                            disabled={Boolean(editingAssignment)}
                                            required
                                        />
                                    </div>
                                    <div className="nx-field">
                                        <label>Course</label>
                                        <select
                                            value={form.courseId}
                                            onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                                            required
                                        >
                                            <option value="">Select Assigned Course</option>
                                            {filteredCourses.map((c) => (
                                                <option key={`${c.semesterId}-${c.id}`} value={c.id}>
                                                    {c.name} (#{c.id})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="nx-form-row">
                                    <div className="nx-field">
                                        <label>Assignment Title</label>
                                        <input
                                            value={form.title}
                                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="nx-field">
                                        <label>Due Date</label>
                                        <input
                                            type="date"
                                            value={form.dueDate}
                                            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="nx-field">
                                    <label>Instructions / Description</label>
                                    <input
                                        value={form.description}
                                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                                    />
                                </div>
                                <button className="nx-primary-btn" type="submit" disabled={uploading}>
                                    {uploading ? "Saving..." : editingAssignment ? "Save Assignment Changes" : "Upload Assignment"}
                                </button>
                            </form>
                        </section>

                        <section className="nx-panel">
                            <div className="nx-panel-header">
                                <div>
                                    <span className="nx-section-tag">ASSIGNMENT CARDS</span>
                                    <h2>{filteredAssignments.length} Assignments</h2>
                                </div>
                            </div>

                            {filteredAssignments.length ? (
    <div
        style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px"
        }}
    >
        {filteredAssignments.map((a) => {
            const subCount = getSubmissionsList(a).length;
            return (
                <button
                    type="button"
                    key={`assign-card-${a.departmentId}-${a.semesterId}-${a.id}`}
                    onClick={() => handleOpenAssignmentCard(a)}
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                        padding: "14px",
                        borderRadius: "12px",
                        border: "1px solid rgba(15, 23, 42, 0.14)",
                        background: "#fff",
                        textAlign: "left",
                        width: "100%",
                        cursor: "pointer"
                    }}
                >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                        <strong>{a.title || `Assignment ${a.id}`}</strong>
                        <span className="nx-id-pill">#{a.id}</span>
                    </div>
                    <small style={{ color: "#475569" }}>
                        Course #{a.courseId}
                        {a.dueDate ? ` • Due: ${a.dueDate}` : ""}
                    </small>
                    <span className="nx-uid-tag">
                        Submitted: {subCount} {subCount === 1 ? "student" : "students"}
                    </span>
                </button>
            );
        })}
    </div>
) : (
    <div className="nx-empty-state">Is semester mein koi assignment nahi hai.</div>
)}

                        </section>
                    </div>
                </>
            )}
        </div>
    );
}
