import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    adminLogin, getDepartments, getStudents, getTeachers, getCourses,
    addDepartment, addStudent, addTeacher, addCourse, assignTeacher,
    updateStudent, deleteStudent, updateTeacher, deleteTeacher,
    updateCourse, deleteCourse
} from "./lmsApi";
import DashboardForms from "./DashboardForms";
import DashboardRoster from "./DashboardRoster";
import Spinner from "./Spinner";
import "./AdminMobileCrud.css";

const EMPTY_DEPT = { id: "", name: "" };
const EMPTY_STUDENT = { departmentId: "", semesterId: "", studentId: "", name: "", role: "Student", uid: "" };
const EMPTY_TEACHER = { departmentId: "", semesterId: "", teacherId: "", name: "", uid: "" };
const EMPTY_COURSE = { departmentId: "", semesterId: "", courseId: "", name: "" };
const EMPTY_ASSIGN = { departmentId: "", semesterId: "", courseId: "", teacherId: "" };

// Which form tab and roster tab to show for each operation type
const TAB_MAP = {
    department: { formTab: "department", dataTab: null, title: "Department", showRoster: false },
    student: { formTab: "student", dataTab: "students", title: "Student", showRoster: true },
    teacher: { formTab: "teacher", dataTab: "teachers", title: "Teacher", showRoster: true },
    course: { formTab: "course", dataTab: "courses", title: "Course", showRoster: true },
    assign: { formTab: "assign", dataTab: null, title: "Assign Faculty", showRoster: false }
};

export default function AdminMobileCrud({ user, onLogout }) {
    const uid = user?.uid;
    const navigate = useNavigate();
    const { type } = useParams();

    const config = TAB_MAP[type] || TAB_MAP.department;

    const [departments, setDepartments] = useState([]);
    const [students, setStudents] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [courses, setCourses] = useState([]);

    const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
    const [selectedSemesterId, setSelectedSemesterId] = useState("");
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

    const activeFormTab = config.formTab;
    const activeDataTab = config.dataTab || "students";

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
        items.filter(
            (i) => String(i.departmentId) === selectedDepartmentId &&
                   String(i.semesterId) === selectedSemesterId
        );

    const visibleStudents = scope(students);
    const visibleTeachers = scope(teachers);
    const visibleCourses = scope(courses);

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

    function handleEditRecord(recordType, item, index) {
        const target =
            recordType === "student" ? visibleStudents[index] ?? item
            : recordType === "teacher" ? visibleTeachers[index] ?? item
            : visibleCourses[index] ?? item;

        setEditingRecord({ type: recordType, originalId: target.id, index });

        if (recordType === "student") {
            setStudent({
                departmentId: String(target.departmentId),
                semesterId: String(target.semesterId),
                studentId: String(target.id),
                name: target.name || "",
                role: target.role || "Student",
                uid: target.uid || ""
            });
        } else if (recordType === "teacher") {
            setTeacher({
                departmentId: String(target.departmentId),
                semesterId: String(target.semesterId),
                teacherId: String(target.id),
                name: target.name || "",
                uid: target.uid || ""
            });
        } else if (recordType === "course") {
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

    function handleDeleteRecord(recordType, item) {
        const params = { departmentId: item.departmentId, semesterId: item.semesterId };
        runAction(async () => {
            if (recordType === "student") await deleteStudent(uid, item.id, params);
            if (recordType === "teacher") await deleteTeacher(uid, item.id, params);
            if (recordType === "course") await deleteCourse(uid, item.id, params);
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
        showAll: false,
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
            <div className="amc-page">
                <div className="amc-panel" style={{ textAlign: "center", maxWidth: 480, margin: "80px auto" }}>
                    <span className="amc-kicker">RESTRICTED ACCESS</span>
                    <h2>Authentication Required</h2>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="amc-page">
                <Spinner text={`Loading ${config.title}...`} />
            </div>
        );
    }

    return (
        <div className="amc-page">
            <header className="amc-topbar">
                <button
                    type="button"
                    className="amc-back-btn"
                    onClick={() => navigate("/admin/mobile/operations")}
                >
                    ← Back
                </button>
                <div className="amc-pill">
                    <span className="amc-dot" />
                    <strong>{user?.name || "Administrator"}</strong>
                </div>
            </header>

            <div className="amc-header">
                <span className="amc-kicker">CRUD OPERATIONS</span>
                <h2>{config.title}</h2>
            </div>

            {message && (
                <div className="amc-toast success">
                    <span>✓</span><p style={{ margin: 0 }}>{message}</p>
                    <button type="button" onClick={() => setMessage("")}>×</button>
                </div>
            )}
            {error && (
                <div className="amc-toast error">
                    <span>!</span><p style={{ margin: 0 }}>{error}</p>
                    <button type="button" onClick={() => setError("")}>×</button>
                </div>
            )}

            <div className="amc-content">
                {/* Only show the form — tabs are hidden via CSS */}
                <DashboardForms
                    activeTab={activeFormTab}
                    setActiveTab={() => {}}
                    {...sharedFormProps}
                />

                {/* Show roster only if this type has records to show */}
                {config.showRoster && (
                    <div>
                        <DashboardRoster
                            activeTab={activeDataTab}
                            setActiveTab={() => {}}
                            {...sharedRosterProps}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}