import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
    adminLogin, getDepartments, getStudents, getTeachers, getCourses,
    addDepartment, addStudent, addTeacher, addCourse, assignTeacher,
    updateStudent, deleteStudent, updateTeacher, deleteTeacher,
    updateCourse, deleteCourse
} from "./lmsApi";
import DashboardForms from "./DashboardForms";
import DashboardRoster from "./DashboardRoster";
import AdminRolesPage from "./AdminRolesPage";
import Spinner from "./Spinner";
import "./AdminDashboard.css";

const EMPTY_DEPT = { id: "", name: "" };
const EMPTY_STUDENT = { departmentId: "", semesterId: "", studentId: "", name: "", role: "Student", uid: "" };
const EMPTY_TEACHER = { departmentId: "", semesterId: "", teacherId: "", name: "", uid: "" };
const EMPTY_COURSE = { departmentId: "", semesterId: "", courseId: "", name: "" };
const EMPTY_ASSIGN = { departmentId: "", semesterId: "", courseId: "", teacherId: "" };

export default function AdminDashboard({ user, onLogout }) {
    const uid = user?.uid;
    const navigate = useNavigate();

    const [departments, setDepartments] = useState([]);
    const [students, setStudents] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [courses, setCourses] = useState([]);

    const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
    const [selectedSemesterId, setSelectedSemesterId] = useState("");
    const [showAll, setShowAll] = useState(false);
    const [showRolesPage, setShowRolesPage] = useState(false);
    const [activeFormTab, setActiveFormTab] = useState("department");
    const [activeDataTab, setActiveDataTab] = useState("students");
    const [editingRecord, setEditingRecord] = useState(null);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const [department, setDepartment] = useState(EMPTY_DEPT);
    const [student, setStudent] = useState(EMPTY_STUDENT);
    const [teacher, setTeacher] = useState(EMPTY_TEACHER);
    const [course, setCourse] = useState(EMPTY_COURSE);
    const [assignment, setAssignment] = useState(EMPTY_ASSIGN);

    const loadData = useCallback(async () => {
        const [d, s, t, c] = await Promise.all([
            getDepartments(uid), getStudents(uid), getTeachers(uid), getCourses(uid)
        ]);
        setDepartments(d.departments || []);
        setStudents(s.students || []);
        setTeachers(t.teachers || []);
        setCourses(c.courses || []);
    }, [uid]);

    useEffect(() => {
        if (!uid) { setLoading(false); return; }
        (async () => {
            try {
                setLoading(true);
                await adminLogin(uid);
                await loadData();
            } catch (err) { setError(err.message); }
            finally { setLoading(false); }
        })();
    }, [uid, loadData]);

    useEffect(() => {
        if (!departments.length) { setSelectedDepartmentId(""); return; }
        if (!departments.some((d) => String(d.id) === selectedDepartmentId)) {
            setSelectedDepartmentId(String(departments[0].id));
        }
    }, [departments, selectedDepartmentId]);

    const selectedDepartment = departments.find((d) => String(d.id) === selectedDepartmentId);
    const semesters = selectedDepartment?.semesters || [];

    useEffect(() => {
        if (!semesters.length) { setSelectedSemesterId(""); return; }
        if (!semesters.some((s) => String(s.id) === selectedSemesterId)) {
            setSelectedSemesterId(String(semesters[0].id));
        }
    }, [semesters, selectedSemesterId]);

    const selectedSemester = semesters.find((s) => String(s.id) === selectedSemesterId);

    const scope = (items) =>
        showAll ? items : items.filter(
            (i) => String(i.departmentId) === selectedDepartmentId &&
                   String(i.semesterId) === selectedSemesterId
        );

    const visibleStudents = scope(students);
    const visibleTeachers = scope(teachers);
    const visibleCourses = scope(courses);

    const occupancyPercent =
        selectedSemester?.totalSeats > 0
            ? Math.min(Math.round((selectedSemester.admittedStudents / selectedSemester.totalSeats) * 100), 100)
            : 0;

    async function runAction(action, reset) {
        try {
            setActionLoading(true); setError(""); setMessage("");
            await action();
            await loadData();
            reset?.();
            setEditingRecord(null);
            setMessage("Operation completed successfully!");
        } catch (err) { setError(err.message); }
        finally { setActionLoading(false); }
    }

    function handleEditRecord(type, item, index) {
        const target =
            type === "student" ? visibleStudents[index] ?? item
            : type === "teacher" ? visibleTeachers[index] ?? item
            : visibleCourses[index] ?? item;

        setEditingRecord({ type, originalId: target.id, index });

        if (window.innerWidth <= 768) {
            navigate(`/admin/mobile/crud/${type}`);
            return;
        }

        setActiveFormTab(type);
        if (type === "student") {
            setStudent({
                departmentId: String(target.departmentId),
                semesterId: String(target.semesterId),
                studentId: String(target.id),
                name: target.name || "",
                role: target.role || "Student",
                uid: target.uid || ""
            });
        } else if (type === "teacher") {
            setTeacher({
                departmentId: String(target.departmentId),
                semesterId: String(target.semesterId),
                teacherId: String(target.id),
                name: target.name || "",
                uid: target.uid || ""
            });
        } else if (type === "course") {
            setCourse({
                departmentId: String(target.departmentId),
                semesterId: String(target.semesterId),
                courseId: String(target.id),
                name: target.name || ""
            });
        }
    }

    function handleCancelEdit() {
        setEditingRecord(null);
        setStudent(EMPTY_STUDENT);
        setTeacher(EMPTY_TEACHER);
        setCourse(EMPTY_COURSE);
    }

    function handleDeleteRecord(type, item) {
        const params = { departmentId: item.departmentId, semesterId: item.semesterId };
        runAction(async () => {
            if (type === "student") await deleteStudent(uid, item.id, params);
            if (type === "teacher") await deleteTeacher(uid, item.id, params);
            if (type === "course") await deleteCourse(uid, item.id, params);
        });
    }

    const sharedFormProps = {
        departments, teachers, courses, loading: actionLoading, editingRecord,
        onCancelEdit: handleCancelEdit,
        department, setDepartment, student, setStudent,
        teacher, setTeacher, course, setCourse,
        assignment, setAssignment,
        onCreateDepartment: (e) => {
            e.preventDefault();
            runAction(
                () => addDepartment(uid, { id: Number(department.id), name: department.name }),
                () => setDepartment(EMPTY_DEPT)
            );
        },
        onEnrollStudent: (e) => {
            e.preventDefault();
            const payload = {
                departmentId: Number(student.departmentId),
                semesterId: Number(student.semesterId),
                studentId: Number(student.studentId),
                id: Number(student.studentId),
                name: student.name,
                role: student.role || "Student",
                uid: student.uid
            };
            if (editingRecord?.type === "student") {
                runAction(() => updateStudent(uid, editingRecord.originalId, payload), () => setStudent(EMPTY_STUDENT));
            } else {
                runAction(() => addStudent(uid, payload), () => setStudent(EMPTY_STUDENT));
            }
        },
        onRegisterTeacher: (e) => {
            e.preventDefault();
            const payload = {
                departmentId: Number(teacher.departmentId),
                semesterId: Number(teacher.semesterId),
                teacherId: Number(teacher.teacherId),
                id: Number(teacher.teacherId),
                name: teacher.name,
                uid: teacher.uid
            };
            if (editingRecord?.type === "teacher") {
                runAction(() => updateTeacher(uid, editingRecord.originalId, payload), () => setTeacher(EMPTY_TEACHER));
            } else {
                runAction(() => addTeacher(uid, payload), () => setTeacher(EMPTY_TEACHER));
            }
        },
        onAddCourse: (e) => {
            e.preventDefault();
            const payload = {
                departmentId: Number(course.departmentId),
                semesterId: Number(course.semesterId),
                courseId: Number(course.courseId),
                id: Number(course.courseId),
                name: course.name
            };
            if (editingRecord?.type === "course") {
                runAction(() => updateCourse(uid, editingRecord.originalId, payload), () => setCourse(EMPTY_COURSE));
            } else {
                runAction(() => addCourse(uid, payload), () => setCourse(EMPTY_COURSE));
            }
        },
        onAssignTeacher: (e) => {
            e.preventDefault();
            const selectedTeacher = teachers.find(
                (t) => String(t.departmentId) === assignment.departmentId &&
                       String(t.semesterId) === assignment.semesterId &&
                       String(t.id) === assignment.teacherId
            );
            if (!selectedTeacher) { setError("Please select a valid teacher."); return; }
            runAction(
                () => assignTeacher(uid, {
                    departmentId: Number(assignment.departmentId),
                    semesterId: Number(assignment.semesterId),
                    courseId: Number(assignment.courseId),
                    teacherId: Number(assignment.teacherId),
                    teacherName: selectedTeacher.name
                }),
                () => setAssignment(EMPTY_ASSIGN)
            );
        }
    };

    const sharedRosterProps = {
        showAll,
        selectedDepartment,
        selectedSemester,
        students: visibleStudents,
        teachers: visibleTeachers,
        courses: visibleCourses,
        onEditStudent: (item, idx) => handleEditRecord("student", item, idx),
        onDeleteStudent: (item) => handleDeleteRecord("student", item),
        onEditTeacher: (item, idx) => handleEditRecord("teacher", item, idx),
        onDeleteTeacher: (item) => handleDeleteRecord("teacher", item),
        onEditCourse: (item, idx) => handleEditRecord("course", item, idx),
        onDeleteCourse: (item) => handleDeleteRecord("course", item)
    };

    if (!uid) {
        return (
            <div className="ad-page">
                <div className="ad-panel" style={{ textAlign: "center", maxWidth: 480, margin: "80px auto" }}>
                    <span className="ad-kicker">RESTRICTED ACCESS</span>
                    <h2>Authentication Required</h2>
                    <p>Please sign in with your authorized administrator credentials.</p>
                </div>
            </div>
        );
    }

    if (showRolesPage) {
        return <AdminRolesPage user={user} onBackToDashboard={() => setShowRolesPage(false)} />;
    }

    if (loading) {
        return (
            <div className="ad-page">
                <Spinner text="Loading dashboard..." />
            </div>
        );
    }

    return (
        <div className="ad-page">
            <header className="ad-topbar">
                <div className="ad-brand">
                    <div className="ad-logo">N</div>
                    <div>
                        <span className="ad-kicker">EXECUTIVE ACADEMIC PORTAL</span>
                        <h1>NexoraLMS Command Center</h1>
                    </div>
                </div>

                <div className="ad-header-actions">
                    <button type="button" className="ad-btn-ghost" onClick={() => setShowRolesPage(true)}>
                        Users &amp; Roles
                    </button>
                    <div className="ad-pill">
                        <span className="ad-dot" />
                        <strong>{user?.name || "Administrator"}</strong>
                    </div>
                    {onLogout && (
                        <button type="button" className="ad-btn-logout" onClick={onLogout}>Logout</button>
                    )}
                </div>
            </header>

            {message && (
                <div className="ad-toast success">
                    <span>✓</span><p style={{ margin: 0 }}>{message}</p>
                    <button type="button" onClick={() => setMessage("")}>×</button>
                </div>
            )}
            {error && (
                <div className="ad-toast error">
                    <span>!</span><p style={{ margin: 0 }}>{error}</p>
                    <button type="button" onClick={() => setError("")}>×</button>
                </div>
            )}

            <section className="ad-kpis">
                <div className="ad-kpi"><span>Departments</span><h3>{departments.length}</h3><small>Active Faculties</small></div>
                <div className="ad-kpi"><span>Total Students</span><h3>{students.length}</h3><small>Enrolled University-Wide</small></div>
                <div className="ad-kpi"><span>Faculty Members</span><h3>{teachers.length}</h3><small>Registered Instructors</small></div>
                <div className="ad-kpi"><span>Active Courses</span><h3>{courses.length}</h3><small>Across All Semesters</small></div>
            </section>

            <section className="ad-panel ad-overview-panel">
                <div className="ad-panel-header">
                    <div>
                        <span className="ad-kicker">TELEMETRY &amp; CAPACITY</span>
                        <h2>University Overview</h2>
                    </div>
                    <button type="button" className="ad-toggle-btn" onClick={() => setShowAll((p) => !p)}>
                        {showAll ? "Filter by Selected Semester" : `View All Records (${students.length + teachers.length + courses.length})`}
                    </button>
                </div>

                <div className="ad-filter-bar">
                    <div className="ad-field">
                        <label>Department</label>
                        <select value={selectedDepartmentId}
                                onChange={(e) => { setSelectedDepartmentId(e.target.value); setSelectedSemesterId(""); }}>
                            <option value="">Select Department</option>
                            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                    </div>
                    {selectedDepartment && (
                        <div className="ad-field">
                            <label>Academic Semester</label>
                            <select value={selectedSemesterId} onChange={(e) => setSelectedSemesterId(e.target.value)}>
                                <option value="">Select Semester</option>
                                {semesters.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                    )}
                </div>

                {selectedSemester ? (
                    <div className="ad-seats-box">
                        <div className="ad-seats-title">
                            <div>
                                <h3>{selectedDepartment?.name}</h3>
                                <p>{selectedSemester.name} — Seat Allocation Matrix</p>
                            </div>
                            <span className="ad-id-pill">{occupancyPercent}% Occupied</span>
                        </div>
                        <div className="ad-seats-layout">
                            <SeatOccupancyRing percent={occupancyPercent} />
                            <div className="ad-seats-grid">
                                <div className="ad-seat-metric"><span>Total Capacity</span><strong>{selectedSemester.totalSeats}</strong></div>
                                <div className="ad-seat-metric"><span>Admitted Students</span><strong>{selectedSemester.admittedStudents}</strong></div>
                                <div className="ad-seat-metric"><span>Remaining Seats</span><strong>{selectedSemester.remainingSeats}</strong></div>
                            </div>
                        </div>
                    </div>
                ) : (
                    !departments.length && (
                        <div className="ad-empty">No departments registered yet. Create your first department below.</div>
                    )
                )}
            </section>

            {/* Desktop workspace — forms + roster */}
            <div className="ad-workspace ad-desktop-only">
                <DashboardForms activeTab={activeFormTab} setActiveTab={setActiveFormTab} {...sharedFormProps} />
                <DashboardRoster activeTab={activeDataTab} setActiveTab={setActiveDataTab} {...sharedRosterProps} />
            </div>

            {/* Mobile — only Perform CRUD card, no roster */}
            <section className="ad-mobile" aria-label="Academic Operations">
                <div className="ad-mobile-home">
                    <div className="ad-mobile-ops-header">
                        <span className="ad-kicker">ADMINISTRATION</span>
                        <h2>Academic Operations</h2>
                    </div>

                    <button
                        type="button"
                        className="ad-mobile-crud-card"
                        onClick={() => navigate("/admin/mobile/operations")}
                    >
                        <div className="ad-mobile-crud-icon">⚙️</div>
                        <div className="ad-mobile-crud-text">
                            <strong>Perform CRUD</strong>
                            <small>Create, Read, Update, Delete records</small>
                        </div>
                        <span className="ad-mobile-crud-arrow">→</span>
                    </button>
                </div>
            </section>
        </div>
    );
}

function SeatOccupancyRing({ percent = 0, size = 116, strokeWidth = 9 }) {
    const safePercent = Math.max(0, Math.min(Number(percent) || 0, 100));
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (safePercent / 100) * circumference;

    return (
        <div
            className="ad-ring-wrap"
            style={{ width: `${size}px`, height: `${size}px` }}
            aria-label={`${safePercent}% seats occupied`}
        >
            <svg className="ad-ring-svg" viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
                <circle className="ad-ring-track" cx={size / 2} cy={size / 2} r={radius} strokeWidth={strokeWidth} />
                <circle
                    className="ad-ring-fill"
                    cx={size / 2} cy={size / 2} r={radius} strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                />
            </svg>
            <div className="ad-ring-label">
                <strong>{safePercent}%</strong>
                <small>Filled</small>
            </div>
        </div>
    );
}