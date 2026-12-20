import "./DashboardRoster.css";

export default function DashboardRoster({
    activeTab, setActiveTab, showAll, selectedDepartment, selectedSemester,
    students, teachers, courses,
    onEditStudent, onDeleteStudent, onEditTeacher, onDeleteTeacher, onEditCourse, onDeleteCourse
}) {
    const scopeText = showAll
        ? "ALL UNIVERSITY RECORDS"
        : selectedSemester
        ? `${selectedDepartment?.name} • ${selectedSemester.name}`
        : "DIRECTORY";

    function renderCard({ key, avatar, avatarClass = "", title, subtitle, meta, id, onEdit, onDelete }) {
        return (
            <div className="dr-card" key={key}>
                <div className={`dr-avatar ${avatarClass}`}>{avatar}</div>
                <div className="dr-info">
                    <h4>{title}</h4>
                    <p>{subtitle}</p>
                    {meta}
                </div>
                <span className="dr-id">ID #{id}</span>
                <div className="dr-actions">
                    <button type="button" className="dr-btn-edit" onClick={onEdit}>Edit</button>
                    <button type="button" className="dr-btn-delete" onClick={onDelete}>Delete</button>
                </div>
            </div>
        );
    }

    const tabs = [
        { id: "students", label: `Students (${students.length})` },
        { id: "teachers", label: `Teachers (${teachers.length})` },
        { id: "courses", label: `Courses (${courses.length})` }
    ];

    return (
        <section className="dr-panel">
            <div className="dr-header">
                <span className="dr-kicker">{scopeText}</span>
                <h2>Academic Roster</h2>
            </div>

            <div className="dr-tabs">
                {tabs.map((tab) => (
                    <button key={tab.id} type="button"
                            className={`dr-tab ${activeTab === tab.id ? "active" : ""}`}
                            onClick={() => setActiveTab(tab.id)}>
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="dr-list">
                {activeTab === "students" && (
                    students.length ? students.map((s, idx) =>
                        renderCard({
                            key: `${s.departmentId}-${s.semesterId}-${s.id}`,
                            avatar: s.name?.charAt(0)?.toUpperCase() || "S",
                            title: s.name,
                            subtitle: `${s.departmentName || `Dept #${s.departmentId}`} • ${s.semesterName || `Sem #${s.semesterId}`}`,
                            meta: s.uid && <span style={{ fontSize: "0.7rem", color: "var(--color-primary)" }}>UID: {s.uid}</span>,
                            id: s.id,
                            onEdit: () => onEditStudent?.(s, idx),
                            onDelete: () => onDeleteStudent?.(s)
                        })
                    ) : <div className="dr-empty">No students found in this view.</div>
                )}

                {activeTab === "teachers" && (
                    teachers.length ? teachers.map((t, idx) =>
                        renderCard({
                            key: `${t.departmentId}-${t.semesterId}-${t.id}`,
                            avatar: t.name?.charAt(0)?.toUpperCase() || "T",
                            avatarClass: "gold",
                            title: t.name,
                            subtitle: `${t.departmentName || `Dept #${t.departmentId}`} • ${t.semesterName || `Sem #${t.semesterId}`}`,
                            meta: t.uid && <span style={{ fontSize: "0.7rem", color: "var(--color-primary)" }}>UID: {t.uid}</span>,
                            id: t.id,
                            onEdit: () => onEditTeacher?.(t, idx),
                            onDelete: () => onDeleteTeacher?.(t)
                        })
                    ) : <div className="dr-empty">No teachers found in this view.</div>
                )}

                {activeTab === "courses" && (
                    courses.length ? courses.map((c, idx) =>
                        renderCard({
                            key: `${c.departmentId}-${c.semesterId}-${c.id}`,
                            avatar: c.name?.charAt(0)?.toUpperCase() || "C",
                            avatarClass: "emerald",
                            title: c.name,
                            subtitle: `${c.departmentName || `Dept #${c.departmentId}`} • ${c.semesterName || `Sem #${c.semesterId}`}`,
                            meta: (
                                <span style={{
                                    display: "inline-block", marginTop: 4, padding: "2px 8px",
                                    borderRadius: 999, fontSize: "0.7rem", fontWeight: 600,
                                    background: c.assignedTeacherName ? "var(--color-success-soft)" : "var(--color-warning-soft)",
                                    color: c.assignedTeacherName ? "#047857" : "#b45309"
                                }}>
                                    {c.assignedTeacherName ? `Instructor: ${c.assignedTeacherName}` : "Instructor Unassigned"}
                                </span>
                            ),
                            id: c.id,
                            onEdit: () => onEditCourse?.(c, idx),
                            onDelete: () => onDeleteCourse?.(c)
                        })
                    ) : <div className="dr-empty">No courses found in this view.</div>
                )}
            </div>
        </section>
    );
}