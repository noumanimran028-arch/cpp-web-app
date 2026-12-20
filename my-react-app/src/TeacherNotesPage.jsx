import { useEffect, useState, useCallback, useMemo } from "react";
import {
    getTeacherProfileData,
    getTeacherDepartments,
    uploadAssignment,
    updateAssignment,
    deleteAssignment,
    getAssignments
} from "./lmsApi";
import Spinner from "./Spinner";
import "./TeacherNotesPage.css";

const SUGGESTED_NOTE_NAMES = [
    "Lecture 01 Notes",
    "Lecture 02 Notes",
    "Lab Handout",
    "Midterm Revision Notes"
];

const EMPTY_NOTE_FORM = {
    departmentId: "",
    semesterId: "",
    noteId: "",
    courseId: "",
    title: "",
    notesText: ""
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

export default function TeacherNotesPage({ user, onBackToDashboard, onLogout }) {
    const uid = user?.uid || "";

    const [profile, setProfile] = useState(null);
    const [courses, setCourses] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [notes, setNotes] = useState([]);

    const [form, setForm] = useState(EMPTY_NOTE_FORM);
    const [editingNote, setEditingNote] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const loadNotesData = useCallback(async () => {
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

            const onlyNotes = (assignData.assignments || []).filter(isNoteItem);
            setNotes(onlyNotes);

            const deptList = deptData.departments || [];
            setDepartments(deptList);

            setForm((prev) => {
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

                return {
                    ...prev,
                    departmentId: deptIdStr,
                    semesterId: defaultSem ? String(defaultSem.id) : ""
                };
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [uid]);

    useEffect(() => {
        loadNotesData();
    }, [loadNotesData]);

    const selectedDept = useMemo(
        () => departments.find((d) => String(d.id) === String(form.departmentId)),
        [departments, form.departmentId]
    );

    const semesters = useMemo(() => selectedDept?.semesters || [], [selectedDept]);

    const selectedSemester = useMemo(
        () => semesters.find((s) => String(s.id) === String(form.semesterId)),
        [semesters, form.semesterId]
    );

    const filteredCourses = useMemo(
        () =>
            courses.filter(
                (c) =>
                    (!form.departmentId || String(c.departmentId) === String(form.departmentId)) &&
                    (!form.semesterId || String(c.semesterId) === String(form.semesterId))
            ),
        [courses, form.departmentId, form.semesterId]
    );

    const filteredNotes = useMemo(
        () =>
            notes.filter(
                (n) =>
                    (!form.departmentId || String(n.departmentId) === String(form.departmentId)) &&
                    (!form.semesterId || String(n.semesterId) === String(form.semesterId))
            ),
        [notes, form.departmentId, form.semesterId]
    );

    function handleDepartmentChange(newDeptId) {
        const nextDept = departments.find((d) => String(d.id) === String(newDeptId));
        const firstSemId = nextDept?.semesters?.[0]?.id ? String(nextDept.semesters[0].id) : "";
        setEditingNote(null);
        setForm((prev) => ({
            ...prev,
            departmentId: newDeptId,
            semesterId: firstSemId,
            courseId: ""
        }));
    }

    function startEdit(note) {
        setEditingNote({
            id: note.id,
            departmentId: note.departmentId,
            semesterId: note.semesterId
        });
        setForm({
            departmentId: String(note.departmentId),
            semesterId: String(note.semesterId),
            noteId: String(note.id),
            courseId: String(note.courseId || ""),
            title: note.title || "",
            notesText: note.notesText || note.description || ""
        });
        setError("");
        setMessage("");
    }

    function cancelEdit() {
        setEditingNote(null);
        setForm((prev) => ({
            ...EMPTY_NOTE_FORM,
            departmentId: prev.departmentId,
            semesterId: prev.semesterId
        }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setMessage("");

        const payload = {
            departmentId: Number(form.departmentId),
            semesterId: Number(form.semesterId),
            assignmentId: Number(form.noteId),
            courseId: Number(form.courseId),
            title: form.title.trim(),
            description: "Lecture Notes",
            notesText: form.notesText.trim(),
            dueDate: "",
            entryType: "note"
        };

        try {
            setSaving(true);
            if (editingNote) {
                await updateAssignment(uid, editingNote.id, payload);
                setMessage("Notes update ho gaye!");
                cancelEdit();
            } else {
                await uploadAssignment(uid, payload);
                setMessage("Notes students ke liye upload ho gaye!");
                setForm((prev) => ({
                    ...prev,
                    noteId: "",
                    courseId: "",
                    title: "",
                    notesText: ""
                }));
            }
            await loadNotesData();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(note) {
        setError("");
        setMessage("");

        try {
            setSaving(true);
            await deleteAssignment(uid, note.id, {
                departmentId: note.departmentId,
                semesterId: note.semesterId
            });
            if (editingNote?.id === note.id) {
                cancelEdit();
            }
            setMessage("Note delete ho gaya!");
            await loadNotesData();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    if (!uid) {
        return (
            <div className="tn-guard">
                <div className="tn-guard-card">
                    <span className="tn-badge">RESTRICTED ACCESS</span>
                    <h2>Teacher Sign In Required</h2>
                    <p>Sign in with your registered teacher UID to upload and manage notes.</p>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="tn-page">
                <Spinner text="Loading notes..." />
            </div>
        );
    }

    return (
        <div className="tn-page">
            <header className="tn-topbar">
                <div className="tn-brand">
                    <div className="tn-logo">N</div>
                    <div>
                        <span className="tn-kicker">STUDY MATERIAL</span>
                        <h1>Teacher Notes Portal</h1>
                    </div>
                </div>

                <div className="tn-header-actions">
                    {onBackToDashboard && (
                        <button
                            type="button"
                            className="tn-cancel-btn"
                            onClick={onBackToDashboard}
                        >
                            ← Back to Dashboard
                        </button>
                    )}
                    <div className="tn-pill">
                        <span className="tn-dot" />
                        <strong>{profile?.name || user?.name || "Teacher"}</strong>
                    </div>
                    {onLogout && (
                        <button type="button" className="tn-cancel-btn" onClick={onLogout}>
                            Logout
                        </button>
                    )}
                </div>
            </header>

            {message && (
                <div className="tn-toast tn-toast-success">
                    <span>✓</span>
                    <p>{message}</p>
                </div>
            )}

            {error && (
                <div className="tn-toast tn-toast-error">
                    <span>!</span>
                    <p>{error}</p>
                </div>
            )}

            <section className="tn-kpi-strip">
                <div className="tn-kpi-card">
                    <span>Department</span>
                    <h3>{selectedDept?.name || "—"}</h3>
                    <small>ID: {selectedDept?.id ?? "—"}</small>
                </div>
                <div className="tn-kpi-card">
                    <span>Semester</span>
                    <h3>{selectedSemester?.name || "—"}</h3>
                    <small>ID: {selectedSemester?.id ?? "—"}</small>
                </div>
                <div className="tn-kpi-card">
                    <span>Assigned Courses</span>
                    <h3>{filteredCourses.length}</h3>
                    <small>In Selected Semester</small>
                </div>
                <div className="tn-kpi-card">
                    <span>Uploaded Notes</span>
                    <h3>{filteredNotes.length}</h3>
                    <small>Read-only for Students</small>
                </div>
            </section>

            <div className="tn-workspace">
                <section className="tn-panel">
                    <div className="tn-panel-header">
                        <div>
                            <span className="tn-section-tag">COURSE HANDOUTS</span>
                            <h2>{editingNote ? "Edit Notes" : "Upload Notes"}</h2>
                        </div>
                        {editingNote && (
                            <button
                                type="button"
                                className="tn-cancel-btn"
                                onClick={cancelEdit}
                            >
                                Cancel Edit
                            </button>
                        )}
                    </div>

                    <form className="tn-form" onSubmit={handleSubmit}>
                        <div className="tn-form-row">
                            <div className="tn-field">
                                <label>Department</label>
                                <select
                                    value={form.departmentId}
                                    onChange={(e) => handleDepartmentChange(e.target.value)}
                                    disabled={Boolean(editingNote)}
                                    required
                                >
                                    <option value="">Select Department</option>
                                    {departments.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="tn-field">
                                <label>Semester</label>
                                <select
                                    value={form.semesterId}
                                    onChange={(e) =>
                                        setForm({ ...form, semesterId: e.target.value, courseId: "" })
                                    }
                                    disabled={!form.departmentId || Boolean(editingNote)}
                                    required
                                >
                                    <option value="">Select Semester</option>
                                    {semesters.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="tn-form-row">
                            <div className="tn-field">
                                <label>Note ID</label>
                                <input
                                    type="number"
                                    placeholder="e.g. 201"
                                    value={form.noteId}
                                    onChange={(e) => setForm({ ...form, noteId: e.target.value })}
                                    disabled={Boolean(editingNote)}
                                    required
                                />
                            </div>

                            <div className="tn-field">
                                <label>Course</label>
                                <select
                                    value={form.courseId}
                                    onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                                    required
                                >
                                    <option value="">Select Course</option>
                                    {filteredCourses.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name} (#{c.id})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="tn-field">
                            <label>Notes Title</label>
                            <input
                                placeholder="e.g. Lecture 05 — OOP & Templates"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                required
                            />
                            <div className="tn-chips">
                                {SUGGESTED_NOTE_NAMES.map((preset) => (
                                    <button
                                        key={preset}
                                        type="button"
                                        className="tn-chip"
                                        onClick={() => setForm({ ...form, title: preset })}
                                    >
                                        {preset}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="tn-field">
                            <label>Notes Content (Read-only for Students)</label>
                            <textarea
                                className="tn-textarea"
                                rows={6}
                                placeholder="Lecture notes yahan likhein..."
                                value={form.notesText}
                                onChange={(e) => setForm({ ...form, notesText: e.target.value })}
                                required
                            />
                        </div>

                        <button className="tn-primary-btn" type="submit" disabled={saving}>
                            {saving
                                ? "Saving..."
                                : editingNote
                                ? "Save Note Changes"
                                : "Upload Notes"}
                        </button>
                    </form>
                </section>

                <section className="tn-panel">
                    <div className="tn-panel-header">
                        <div>
                            <span className="tn-section-tag">NOTES ARCHIVE</span>
                            <h2>
                                {selectedDept?.name || "Department"} —{" "}
                                {selectedSemester?.name || "Semester"} Notes
                            </h2>
                        </div>
                    </div>

                    {filteredNotes.length ? (
                        <div className="tn-list">
                            {filteredNotes.map((n) => (
                                <div
                                    className="tn-note-card"
                                    key={`note-${n.departmentId}-${n.semesterId}-${n.id}`}
                                >
                                    <div className="tn-note-top">
                                        <div className="tn-note-title">
                                            <div className="tn-avatar">N</div>
                                            <div>
                                                <h4>{n.title}</h4>
                                                <p>
                                                    {n.departmentName} • {n.semesterName} • Course #{n.courseId}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="tn-id-pill">#{n.id}</span>
                                    </div>

                                    <p className="tn-note-body">
                                        {n.notesText || n.description}
                                    </p>

                                    <div className="tn-note-actions">
                                        <button
                                            type="button"
                                            className="tn-edit-btn"
                                            onClick={() => startEdit(n)}
                                            disabled={saving}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            className="tn-danger-btn"
                                            onClick={() => handleDelete(n)}
                                            disabled={saving}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="tn-empty">
                            Is department/semester mein abhi koi notes upload nahi hue.
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}