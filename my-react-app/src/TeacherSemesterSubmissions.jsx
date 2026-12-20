import { useEffect, useState, useMemo } from "react";
import { getAssignments } from "./lmsApi";
import Spinner from "./Spinner";
import "./TeacherSemesterSubmissions.css";

const isNoteItem = (item) => {
    const rawType = String(item?.entryType || item?.type || "").trim().toLowerCase();
    if (rawType === "note" || rawType === "notes") return true;
    if (rawType === "assignment") return false;
    const desc = String(item?.description || "").trim().toLowerCase();
    if (desc === "lecture notes" || desc === "notes") return true;
    const notesText = String(item?.notesText || "").trim();
    const dueDate = String(item?.dueDate || "").trim();
    if (notesText && !dueDate) return true;
    return false;
};

export default function TeacherSemesterSubmissions({
    uid, departments = [], defaultSemesterId = "", assignments: propAssignments = null
}) {
    const [selectedSemesterKey, setSelectedSemesterKey] = useState("");
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const allowedSemesters = useMemo(() => {
        const list = [];
        departments.forEach((dept) => {
            (dept.semesters || []).forEach((sem) => {
                list.push({
                    key: `${dept.id}-${sem.id}`,
                    departmentId: dept.id, departmentName: dept.name,
                    semesterId: sem.id, semesterNumber: sem.number, semesterName: sem.name
                });
            });
        });
        return list;
    }, [departments]);

    useEffect(() => {
        if (!allowedSemesters.length) { setSelectedSemesterKey(""); return; }
        const stillValid = allowedSemesters.some((s) => s.key === selectedSemesterKey);
        if (stillValid) return;
        if (defaultSemesterId) {
            const matched = allowedSemesters.find((sec) => String(sec.semesterId) === String(defaultSemesterId));
            if (matched) { setSelectedSemesterKey(matched.key); return; }
        }
        setSelectedSemesterKey(allowedSemesters[0].key);
    }, [allowedSemesters, defaultSemesterId, selectedSemesterKey]);

    const activeSection = useMemo(
        () => allowedSemesters.find((sec) => sec.key === selectedSemesterKey) || null,
        [allowedSemesters, selectedSemesterKey]
    );

    useEffect(() => {
        if (Array.isArray(propAssignments)) {
            const scoped = propAssignments.filter(
                (a) => !isNoteItem(a) &&
                    (!activeSection ||
                        (String(a.departmentId) === String(activeSection.departmentId) &&
                         String(a.semesterId) === String(activeSection.semesterId)))
            );
            setAssignments(scoped); setError(""); setLoading(false);
            return;
        }
        async function fetchSemesterSubmissions() {
            if (!uid || !activeSection) { setAssignments([]); return; }
            try {
                setLoading(true); setError("");
                const res = await getAssignments(uid, {
                    departmentId: activeSection.departmentId,
                    semesterId: activeSection.semesterId
                });
                setAssignments((res.assignments || []).filter((a) => !isNoteItem(a)));
            } catch (err) { setError(err.message); }
            finally { setLoading(false); }
        }
        fetchSemesterSubmissions();
    }, [uid, activeSection, propAssignments]);

    return (
        <section className="tss-panel">
            <div className="tss-header">
                <span className="tss-kicker">SEMESTER SUBMISSIONS</span>
                <h2>Semester — Student Assignments &amp; Solutions</h2>
            </div>

            {error && <div className="tss-toast error"><span>!</span><p style={{ margin: 0 }}>{error}</p></div>}

            {!allowedSemesters.length ? (
                <div className="tss-empty">You are not assigned to any semester.</div>
            ) : (
                <>
                    <div className="tss-field">
                        <label>Assigned Semester</label>
                        <select value={selectedSemesterKey} onChange={(e) => setSelectedSemesterKey(e.target.value)}>
                            {allowedSemesters.map((sec) => (
                                <option key={sec.key} value={sec.key}>
                                    {sec.departmentName} — {sec.semesterName}
                                </option>
                            ))}
                        </select>
                    </div>

                    {loading ? (
                        <Spinner text={`Loading ${activeSection?.semesterName} submissions...`} />
                    ) : assignments.length ? (
                        <div className="tss-list">
                            {assignments.map((a) => {
                                const subs = a.submissions || [];
                                return (
                                    <div key={`${a.departmentId}-${a.semesterId}-${a.id}`} className="tss-card">
                                        <div className="tss-card-top">
                                            <div style={{ minWidth: 0 }}>
                                                <h4>{a.title} (Assignment #{a.id})</h4>
                                                <p>
                                                    {a.departmentName} • {a.semesterName} • Course #{a.courseId}
                                                    {a.dueDate ? ` • Due: ${a.dueDate}` : ""}
                                                </p>
                                                {a.description && <p>{a.description}</p>}
                                            </div>
                                            <span className="tss-id">
                                                {subs.length} Submission{subs.length === 1 ? "" : "s"}
                                            </span>
                                        </div>

                                        {subs.length ? (
                                            <div className="tss-subs">
                                                {subs.map((s) => (
                                                    <div key={`${a.id}-${s.uid || s.studentId}`} className="tss-sub">
                                                        <strong>{s.studentName} (ID / Roll #{s.studentId})</strong>
                                                        <p>{s.solutionText}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <small style={{ color: "var(--color-muted)" }}>
                                                No submissions for this assignment yet.
                                            </small>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="tss-empty">
                            No assignments uploaded in {activeSection?.semesterName} yet.
                        </div>
                    )}
                </>
            )}
        </section>
    );
}