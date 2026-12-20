import "./DashboardForms.css";

export default function DashboardForms({
    activeTab, setActiveTab, departments, teachers, courses, loading,
    editingRecord, onCancelEdit, department, setDepartment,
    student, setStudent, teacher, setTeacher, course, setCourse,
    assignment, setAssignment,
    onCreateDepartment, onEnrollStudent, onRegisterTeacher, onAddCourse, onAssignTeacher
}) {
    const isEditing = (type) => editingRecord?.type === type;

    function renderDeptSemester(form, setForm) {
        const sems = departments.find((d) => String(d.id) === String(form.departmentId))?.semesters || [];
        return (
            <div className="df-row">
                <div className="df-field">
                    <label>Department</label>
                    <select value={form.departmentId}
                            onChange={(e) => setForm({ ...form, departmentId: e.target.value, semesterId: "" })}
                            required>
                        <option value="">Select Department</option>
                        {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                </div>
                <div className="df-field">
                    <label>Semester</label>
                    <select value={form.semesterId}
                            onChange={(e) => setForm({ ...form, semesterId: e.target.value })}
                            required disabled={!form.departmentId}>
                        <option value="">Select Semester</option>
                        {sems.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
            </div>
        );
    }

    const tabs = [
        { id: "department", label: "+ Department" },
        { id: "student", label: isEditing("student") ? "Edit Student" : "+ Student" },
        { id: "teacher", label: isEditing("teacher") ? "Edit Teacher" : "+ Teacher" },
        { id: "course", label: isEditing("course") ? "Edit Course" : "+ Course" },
        { id: "assign", label: "Assign Faculty" }
    ];

    return (
        <section className="df-panel">
            <div className="df-header">
                <div>
                    <span className="df-kicker">ADMINISTRATION</span>
                    <h2>Academic Operations</h2>
                </div>
                {editingRecord && (
                    <button type="button" className="df-cancel" onClick={onCancelEdit}>
                        Cancel Edit (#{editingRecord.originalId})
                    </button>
                )}
            </div>

            <div className="df-tabs">
                {tabs.map((tab) => (
                    <button key={tab.id} type="button"
                            className={`df-tab ${activeTab === tab.id ? "active" : ""}`}
                            onClick={() => setActiveTab(tab.id)}>
                        {tab.label}
                    </button>
                ))}
            </div>

            {activeTab === "department" && (
                <form className="df-form" onSubmit={onCreateDepartment}>
                    <div className="df-field">
                        <label>Department ID</label>
                        <input type="number" placeholder="e.g. 1"
                            value={department.id}
                            onChange={(e) => setDepartment({ ...department, id: e.target.value })}
                            required />
                    </div>
                    <div className="df-field">
                        <label>Department Name</label>
                        <input placeholder="e.g. Software Engineering"
                            value={department.name}
                            onChange={(e) => setDepartment({ ...department, name: e.target.value })}
                            required />
                    </div>
                    <button className="df-submit" type="submit" disabled={loading}>
                        {loading ? "Processing..." : "Create Department"}
                    </button>
                </form>
            )}

            {activeTab === "student" && (
                <form className="df-form" onSubmit={onEnrollStudent}>
                    {renderDeptSemester(student, setStudent)}
                    <div className="df-row">
                        <div className="df-field">
                            <label>Student ID / Roll Number</label>
                            <input type="number" placeholder="e.g. 243"
                                value={student.studentId}
                                onChange={(e) => setStudent({ ...student, studentId: e.target.value })}
                                required />
                        </div>
                        <div className="df-field">
                            <label>Full Name</label>
                            <input placeholder="e.g. Muhammad Nouman"
                                value={student.name}
                                onChange={(e) => setStudent({ ...student, name: e.target.value })}
                                required />
                        </div>
                    </div>
                    <div className="df-field">
                        <label>Firebase Authentication UID</label>
                        <input placeholder="Paste student's Firebase UID"
                            value={student.uid}
                            onChange={(e) => setStudent({ ...student, uid: e.target.value })} />
                    </div>
                    <div className="df-btn-row">
                        <button className="df-submit" type="submit" disabled={loading}>
                            {loading ? "Saving..." : isEditing("student") ? "Save Student Changes" : "Enroll Student"}
                        </button>
                        {isEditing("student") && (
                            <button type="button" className="df-cancel" onClick={onCancelEdit}>Cancel Edit</button>
                        )}
                    </div>
                </form>
            )}

            {activeTab === "teacher" && (
                <form className="df-form" onSubmit={onRegisterTeacher}>
                    {renderDeptSemester(teacher, setTeacher)}
                    <div className="df-row">
                        <div className="df-field">
                            <label>Faculty ID</label>
                            <input type="number" placeholder="e.g. 501"
                                value={teacher.teacherId}
                                onChange={(e) => setTeacher({ ...teacher, teacherId: e.target.value })}
                                required />
                        </div>
                        <div className="df-field">
                            <label>Instructor Name</label>
                            <input placeholder="e.g. Dr. Ayesha Khan"
                                value={teacher.name}
                                onChange={(e) => setTeacher({ ...teacher, name: e.target.value })}
                                required />
                        </div>
                    </div>
                    <div className="df-field">
                        <label>Firebase Authentication UID</label>
                        <input placeholder="Paste teacher's Firebase UID"
                            value={teacher.uid}
                            onChange={(e) => setTeacher({ ...teacher, uid: e.target.value })} />
                    </div>
                    <div className="df-btn-row">
                        <button className="df-submit" type="submit" disabled={loading}>
                            {loading ? "Saving..." : isEditing("teacher") ? "Save Teacher Changes" : "Register Teacher"}
                        </button>
                        {isEditing("teacher") && (
                            <button type="button" className="df-cancel" onClick={onCancelEdit}>Cancel Edit</button>
                        )}
                    </div>
                </form>
            )}

            {activeTab === "course" && (
                <form className="df-form" onSubmit={onAddCourse}>
                    {renderDeptSemester(course, setCourse)}
                    <div className="df-row">
                        <div className="df-field">
                            <label>Course Code / ID</label>
                            <input type="number" placeholder="e.g. 301"
                                value={course.courseId}
                                onChange={(e) => setCourse({ ...course, courseId: e.target.value })}
                                required />
                        </div>
                        <div className="df-field">
                            <label>Course Title</label>
                            <input placeholder="e.g. Object-Oriented Programming"
                                value={course.name}
                                onChange={(e) => setCourse({ ...course, name: e.target.value })}
                                required />
                        </div>
                    </div>
                    <div className="df-btn-row">
                        <button className="df-submit" type="submit" disabled={loading}>
                            {loading ? "Saving..." : isEditing("course") ? "Save Course Changes" : "Add Course to Curriculum"}
                        </button>
                        {isEditing("course") && (
                            <button type="button" className="df-cancel" onClick={onCancelEdit}>Cancel Edit</button>
                        )}
                    </div>
                </form>
            )}

            {activeTab === "assign" && (
                <form className="df-form" onSubmit={onAssignTeacher}>
                    {renderDeptSemester(assignment, setAssignment)}
                    <div className="df-row">
                        <div className="df-field">
                            <label>Target Course</label>
                            <select value={assignment.courseId}
                                    onChange={(e) => setAssignment({ ...assignment, courseId: e.target.value })}
                                    required disabled={!assignment.semesterId}>
                                <option value="">Select Course</option>
                                {courses
                                    .filter((c) => String(c.departmentId) === String(assignment.departmentId) &&
                                                   String(c.semesterId) === String(assignment.semesterId))
                                    .map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div className="df-field">
                            <label>Assigned Instructor</label>
                            <select value={assignment.teacherId}
                                    onChange={(e) => setAssignment({ ...assignment, teacherId: e.target.value })}
                                    required disabled={!assignment.semesterId}>
                                <option value="">Select Teacher</option>
                                {teachers
                                    .filter((t) => String(t.departmentId) === String(assignment.departmentId) &&
                                                   String(t.semesterId) === String(assignment.semesterId))
                                    .map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <button className="df-submit" type="submit" disabled={loading}>
                        {loading ? "Assigning..." : "Confirm Faculty Assignment"}
                    </button>
                </form>
            )}
        </section>
    );
}