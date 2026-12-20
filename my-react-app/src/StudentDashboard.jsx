import { useEffect, useState, useCallback, useMemo } from "react";
import {
    getStudentProfileData,
    getAssignments,
    submitAssignmentSolution
} from "./lmsApi";
import "./StudentDashboard.css";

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

export default function StudentDashboard({ user }) {
    const uid = user?.uid || "";
    const [profile, setProfile] = useState(null);
    const [courses, setCourses] = useState([]);
    const [assignments, setAssignments] = useState([]);

    // "courses" | "courseDetail" | "readAssignment" | "readNote"
    const [viewMode, setViewMode] = useState("courses");
    const [selectedCourseId, setSelectedCourseId] = useState(null);
    const [readerItem, setReaderItem] = useState(null);

    const [solutions, setSolutions] = useState({});
    const [submittingId, setSubmittingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const loadStudentData = useCallback(async () => {
        if (!uid) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const meData = await getStudentProfileData(uid);
            const student = meData.student;
            const courseList = meData.courses || [];
            setProfile(student);
            setCourses(courseList);

            const assignRes = await getAssignments(uid, {
                departmentId: student?.departmentId || "",
                semesterId: student?.semesterId || ""
            }).catch(() => ({ assignments: [] }));

            const list = assignRes.assignments || [];
            setAssignments(list);

            const initialSolutions = {};
            for (const a of list) {
                if (isNoteItem(a)) continue;
                const existing = (a.submissions || []).find(
                    (s) => s.uid === uid || Number(s.studentId) === Number(student?.id)
                );
                if (existing) {
                    initialSolutions[a.id] = existing.solutionText;
                }
            }
            setSolutions((prev) => ({ ...initialSolutions, ...prev }));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [uid]);

    useEffect(() => {
        loadStudentData();
    }, [loadStudentData]);

    const { assignmentItems, notesItems } = useMemo(() => {
        const submittable = [];
        const notes = [];
        const noteKeys = new Set();

        for (const item of assignments) {
            const key = `${item.departmentId}-${item.semesterId}-${item.id}`;
            if (isNoteItem(item)) {
                if (!noteKeys.has(key)) {
                    noteKeys.add(key);
                    notes.push(item);
                }
            } else {
                submittable.push(item);
            }
        }

        return {
            assignmentItems: submittable.filter(
                (a) => !noteKeys.has(`${a.departmentId}-${a.semesterId}-${a.id}`)
            ),
            notesItems: notes
        };
    }, [assignments]);

    const selectedCourse = useMemo(
        () => courses.find((c) => Number(c.id) === Number(selectedCourseId)) || null,
        [courses, selectedCourseId]
    );

    const visibleAssignments = useMemo(() => {
        if (selectedCourseId != null) {
            return assignmentItems.filter((a) => Number(a.courseId) === Number(selectedCourseId));
        }
        return [];
    }, [assignmentItems, selectedCourseId]);

    const visibleNotes = useMemo(() => {
        if (selectedCourseId != null) {
            return notesItems.filter((n) => Number(n.courseId) === Number(selectedCourseId));
        }
        return [];
    }, [notesItems, selectedCourseId]);

    function handleOpenCoursePage(courseId) {
        setSelectedCourseId(Number(courseId));
        setReaderItem(null);
        setViewMode("courseDetail");
        setError("");
        setMessage("");
    }

    function handleBackToCourses() {
        setSelectedCourseId(null);
        setReaderItem(null);
        setViewMode("courses");
        setError("");
        setMessage("");
    }

    function handleBackToCourseDetail() {
        setReaderItem(null);
        setViewMode("courseDetail");
        setError("");
        setMessage("");
    }

    function handleOpenAssignmentReader(assignment) {
        setReaderItem(assignment);
        setViewMode("readAssignment");
        setError("");
        setMessage("");
    }

    function handleOpenNoteReader(note) {
        setReaderItem(note);
        setViewMode("readNote");
        setError("");
        setMessage("");
    }

    async function handleSolutionSubmit(e, assignment) {
        e.preventDefault();
        if (isNoteItem(assignment)) {
            setError("Notes read-only hain, inka solution submit nahi ho sakta.");
            return;
        }

        const text = (solutions[assignment.id] || "").trim();
        if (!text) {
            setError("Pehle textarea mein solution likhein.");
            return;
        }

        try {
            setSubmittingId(assignment.id);
            setError("");
            setMessage("");

            await submitAssignmentSolution(uid, {
                departmentId: assignment.departmentId,
                semesterId: assignment.semesterId,
                assignmentId: assignment.id,
                solutionText: text
            });

            setMessage(`Assignment #${assignment.id} (${assignment.title}) ka solution submit ho gaya!`);
            await loadStudentData();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmittingId(null);
        }
    }

    if (!uid) {
        return (
            <div className="sd-guard">
                <div className="sd-guard-card">
                    <span className="sd-badge">RESTRICTED ACCESS</span>
                    <h2>Student Sign In Required</h2>
                    <p>Sign in with your registered student UID to view your profile, courses, and assignments.</p>
                </div>
            </div>
        );
    }

    const isDetailView = viewMode === "courseDetail";
    const isReaderView = viewMode === "readAssignment" || viewMode === "readNote";

    const readerSubmitted =
        viewMode === "readAssignment" && readerItem
            ? (readerItem.submissions || []).find(
                  (s) => s.uid === uid || Number(s.studentId) === Number(profile?.id)
              )
            : null;

    return (
        <div className="sd-page">
            <header className="sd-topbar">
                <div className="sd-brand">
                    <div className="sd-logo">S</div>
                    <div>
                        <span className="sd-kicker">STUDENT PORTAL</span>
                        <h1>
                            {isReaderView
                                ? readerItem?.title || (viewMode === "readNote" ? "Notes Reader" : "Assignment Reader")
                                : isDetailView
                                ? selectedCourse?.name || "Course Details"
                                : "Student Dashboard"}
                        </h1>
                    </div>
                </div>

                <div className="sd-header-actions">
                    {isReaderView ? (
                        <button
                            type="button"
                            className="sd-cancel-btn"
                            onClick={handleBackToCourseDetail}
                        >
                            ← Back to Course
                        </button>
                    ) : isDetailView ? (
                        <button
                            type="button"
                            className="sd-cancel-btn"
                            onClick={handleBackToCourses}
                        >
                            ← Back
                        </button>
                    ) : null}
                    <div className="sd-pill">
                        <span className="sd-dot" />
                        <strong>{profile?.name || user?.name || "Student"}</strong>
                    </div>
                </div>
            </header>

            {message && (
                <div className="sd-toast sd-toast-success">
                    <span>✓</span>
                    <p>{message}</p>
                </div>
            )}

            {error && (
                <div className="sd-toast sd-toast-error">
                    <span>!</span>
                    <p>{error}</p>
                </div>
            )}

            {loading ? (
                <div className="sd-empty">Loading student record & courses...</div>
            ) : viewMode === "courses" ? (
                <section className="sd-panel">
                    <div className="sd-panel-header">
                        <div>
                            <span className="sd-section-tag">MY COURSES</span>
                            <h2>Select a Course</h2>
                        </div>
                    </div>

                    {courses.length ? (
                        <div className="sd-courses-grid">
                            {courses.map((c) => (
                                <button
                                    key={`${c.semesterId}-${c.id}`}
                                    type="button"
                                    onClick={() => handleOpenCoursePage(c.id)}
                                    className="sd-course-card"
                                >
                                    <div className="sd-avatar">
                                        {c.name?.charAt(0)?.toUpperCase() || "C"}
                                    </div>
                                    <div className="sd-course-info">
                                        <h4>{c.name}</h4>
                                        <p>{c.assignedTeacherName || "Unassigned"}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="sd-empty">
                            No courses found for your semester yet.
                        </div>
                    )}
                </section>
            ) : viewMode === "readAssignment" && readerItem ? (
                <div className="sd-reader">
                    <div className="sd-detail-toolbar">
                        <button
                            type="button"
                            className="sd-cancel-btn"
                            onClick={handleBackToCourseDetail}
                        >
                            ← Back to {selectedCourse?.name || "Course"}
                        </button>
                        <span className="sd-id-pill">
                            {readerSubmitted ? "Submitted ✓" : `Assignment #${readerItem.id}`}
                        </span>
                    </div>

                    <section className="sd-panel sd-reader-panel">
                        <div className="sd-panel-header">
                            <div>
                                <span className="sd-section-tag">ASSIGNMENT READ MODE</span>
                                <h2>{readerItem.title}</h2>
                            </div>
                        </div>

                        <div className="sd-reader-meta">
                            <span><strong>Course:</strong> #{readerItem.courseId}</span>
                            <span><strong>Teacher:</strong> {readerItem.teacherName || "—"}</span>
                            {readerItem.dueDate && (
                                <span><strong>Due:</strong> {readerItem.dueDate}</span>
                            )}
                        </div>

                        <div className="sd-reader-article">
                            {readerItem.description || "No instructions provided."}
                        </div>

                        {readerItem.notesText && (
                            <>
                                <h3 className="sd-reader-section-title">Reference Notes</h3>
                                <div className="sd-reader-article">{readerItem.notesText}</div>
                            </>
                        )}

                        <form
                            className="sd-reader-form"
                            onSubmit={(e) => handleSolutionSubmit(e, readerItem)}
                        >
                            <div className="sd-field">
                                <label>Your Solution</label>
                                <textarea
                                    className="sd-textarea"
                                    placeholder="Apna solution yahan likhein..."
                                    value={solutions[readerItem.id] ?? ""}
                                    onChange={(e) =>
                                        setSolutions((prev) => ({
                                            ...prev,
                                            [readerItem.id]: e.target.value
                                        }))
                                    }
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                className="sd-primary-btn"
                                disabled={submittingId === readerItem.id}
                            >
                                {submittingId === readerItem.id
                                    ? "Submitting..."
                                    : readerSubmitted
                                    ? "Update Solution"
                                    : "Submit Solution"}
                            </button>
                        </form>
                    </section>
                </div>
            ) : viewMode === "readNote" && readerItem ? (
                <div className="sd-reader">
                    <div className="sd-detail-toolbar">
                        <button
                            type="button"
                            className="sd-cancel-btn"
                            onClick={handleBackToCourseDetail}
                        >
                            ← Back to {selectedCourse?.name || "Course"}
                        </button>
                        <span className="sd-id-pill">Read-only</span>
                    </div>

                    <section className="sd-panel sd-reader-panel">
                        <div className="sd-panel-header">
                            <div>
                                <span className="sd-section-tag">NOTES READ MODE</span>
                                <h2>{readerItem.title}</h2>
                            </div>
                        </div>

                        <div className="sd-reader-meta">
                            <span><strong>Course:</strong> #{readerItem.courseId}</span>
                            <span><strong>Teacher:</strong> {readerItem.teacherName || "—"}</span>
                        </div>

                        <div className="sd-reader-article">
                            {readerItem.notesText || readerItem.description || "Lecture handout"}
                        </div>
                    </section>
                </div>
            ) : (
                <>
                    <div className="sd-detail-toolbar">
                        <button
                            type="button"
                            className="sd-cancel-btn"
                            onClick={handleBackToCourses}
                        >
                            ← Back to Courses
                        </button>
                    </div>

                    <div className="sd-workspace">
                        <section className="sd-panel">
                            <div className="sd-panel-header">
                                <div>
                                    <span className="sd-section-tag">COURSE ASSIGNMENTS</span>
                                    <h2>{selectedCourse?.name || "Course"} — Assignments</h2>
                                </div>
                            </div>

                            {visibleAssignments.length ? (
                                <div className="sd-list">
                                    {visibleAssignments.map((a) => {
                                        const submitted = (a.submissions || []).find(
                                            (s) =>
                                                s.uid === uid ||
                                                Number(s.studentId) === Number(profile?.id)
                                        );

                                        return (
                                            <form
                                                key={`${a.departmentId}-${a.semesterId}-${a.id}`}
                                                className="sd-assign-card"
                                                onSubmit={(e) => handleSolutionSubmit(e, a)}
                                            >
                                                <div className="sd-assign-head">
                                                    <div>
                                                        <h4>{a.title} (Assignment #{a.id})</h4>
                                                        <p>
                                                            Course #{a.courseId} • Teacher: {a.teacherName || "—"}
                                                            {a.dueDate ? ` • Due: ${a.dueDate}` : ""}
                                                        </p>
                                                        {a.description && (
                                                            <p className="sd-assign-desc">{a.description}</p>
                                                        )}
                                                        {a.notesText && (
                                                            <p className="sd-assign-notes">
                                                                <strong>Reference Notes:</strong> {a.notesText}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="sd-assign-actions">
                                                        <button
                                                            type="button"
                                                            className="sd-read-btn"
                                                            onClick={() => handleOpenAssignmentReader(a)}
                                                        >
                                                            Read Mode
                                                        </button>
                                                        <span className="sd-id-pill">
                                                            {submitted ? "Submitted ✓" : "Pending"}
                                                        </span>
                                                    </div>
                                                </div>

                                                <textarea
                                                    className="sd-textarea"
                                                    placeholder="Apna solution yahan likhein..."
                                                    value={solutions[a.id] ?? ""}
                                                    onChange={(e) =>
                                                        setSolutions((prev) => ({
                                                            ...prev,
                                                            [a.id]: e.target.value
                                                        }))
                                                    }
                                                    required
                                                />

                                                <button
                                                    type="submit"
                                                    className="sd-primary-btn"
                                                    disabled={submittingId === a.id}
                                                >
                                                    {submittingId === a.id
                                                        ? "Submitting..."
                                                        : submitted
                                                        ? "Update Solution"
                                                        : "Submit Solution"}
                                                </button>
                                            </form>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="sd-empty">
                                    Is course ke liye abhi koi assignment upload nahi hui.
                                </div>
                            )}
                        </section>

                        <section className="sd-panel">
                            <div className="sd-panel-header">
                                <div>
                                    <span className="sd-section-tag">COURSE HANDOUTS</span>
                                    <h2>{selectedCourse?.name || "Course"} — Notes</h2>
                                </div>
                            </div>

                            {visibleNotes.length ? (
                                <div className="sd-list">
                                    {visibleNotes.map((n) => (
                                        <div
                                            className="sd-note-card"
                                            key={`note-${n.departmentId}-${n.semesterId}-${n.id}`}
                                        >
                                            <div className="sd-note-head">
                                                <h4>{n.title}</h4>
                                                <span className="sd-id-pill">Read-only</span>
                                            </div>
                                            <p className="sd-note-meta">
                                                Course #{n.courseId} • Teacher: {n.teacherName || "—"}
                                            </p>
                                            <p className="sd-note-body">
                                                {n.notesText || n.description || "Lecture handout"}
                                            </p>
                                            <div className="sd-assign-actions">
                                                <button
                                                    type="button"
                                                    className="sd-read-btn"
                                                    onClick={() => handleOpenNoteReader(n)}
                                                >
                                                    Read Mode
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="sd-empty">
                                    Is course ke liye abhi koi notes upload nahi hue.
                                </div>
                            )}
                        </section>
                    </div>
                </>
            )}
        </div>
    );
}