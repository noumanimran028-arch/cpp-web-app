import React, { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, secondaryAuth, db } from "./firebaseConfig";
import "./UserPortal.css";

const USER_BY_UID_API = "http://localhost:8080/api/user-by-uid";
const DEPARTMENTS_API = "http://localhost:8080/api/departments";

export default function UserPortal({ children }) {
  const [activeUser, setActiveUser] = useState(null);
  const [firestoreRole, setFirestoreRole] = useState("");
  const [matchedObject, setMatchedObject] = useState(null);
  const [teacherEnrollments, setTeacherEnrollments] = useState([]);
  const [assignedCourses, setAssignedCourses] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const buildTeacherMultiDeptData = async (primaryTeacher) => {
    const uid = (primaryTeacher.firebaseUid || "").trim();
    const targetName = (primaryTeacher.teacherName || "").trim().toLowerCase();

    const knownTeacherIds = new Set();
    if (primaryTeacher.teacherId !== undefined && primaryTeacher.teacherId !== null) {
      knownTeacherIds.add(String(primaryTeacher.teacherId));
    }

    const enrollmentsMap = new Map();
    const coursesMap = new Map();

    const addEnrollment = (entry) => {
      const key = `${entry.departmentId ?? "d"}_${entry.semesterId ?? "s"}_${entry.teacherId ?? "t"}`;
      if (!enrollmentsMap.has(key)) enrollmentsMap.set(key, entry);
    };

    const addCourse = (course, fallbackDeptName, fallbackSemName, fallbackDeptId, fallbackSemId) => {
      const key = `${course.departmentId ?? fallbackDeptId ?? "d"}_${course.semesterId ?? fallbackSemId ?? "s"}_${course.courseId ?? course.courseName}`;
      if (!coursesMap.has(key)) {
        coursesMap.set(key, {
          ...course,
          departmentId: course.departmentId ?? fallbackDeptId,
          departmentName: course.departmentName || fallbackDeptName || "",
          semesterId: course.semesterId ?? fallbackSemId,
          semesterName: course.semesterName || fallbackSemName || ""
        });
      }
    };

    const primaryCourses =
      (Array.isArray(primaryTeacher.assignedCourses) && primaryTeacher.assignedCourses) ||
      (Array.isArray(primaryTeacher.courses) && primaryTeacher.courses) ||
      [];

    primaryCourses.forEach((c) =>
      addCourse(
        c,
        primaryTeacher.departmentName,
        primaryTeacher.semesterName,
        primaryTeacher.departmentId,
        primaryTeacher.semesterId
      )
    );

    addEnrollment({
      teacherId: primaryTeacher.teacherId,
      teacherName: primaryTeacher.teacherName,
      role: primaryTeacher.role || "Teacher",
      departmentId: primaryTeacher.departmentId,
      departmentName: primaryTeacher.departmentName,
      semesterId: primaryTeacher.semesterId,
      semesterName: primaryTeacher.semesterName,
      semesterNumber: primaryTeacher.semesterNumber
    });

    try {
      const res = await fetch(DEPARTMENTS_API);
      if (res.ok) {
        const depts = await res.json();
        if (Array.isArray(depts)) {
          // 1st pass — collect teacher IDs by UID or Name
          for (const dept of depts) {
            for (const sem of dept.semesters || []) {
              for (const t of sem.teachers || []) {
                const sameUid = uid && (t.firebaseUid || "").trim() === uid;
                const sameName =
                  targetName && (t.teacherName || "").trim().toLowerCase() === targetName;

                if (sameUid || sameName) {
                  if (t.teacherId !== undefined && t.teacherId !== null) {
                    knownTeacherIds.add(String(t.teacherId));
                  }
                  addEnrollment({
                    teacherId: t.teacherId,
                    teacherName: t.teacherName || primaryTeacher.teacherName,
                    role: t.role || primaryTeacher.role || "Teacher",
                    departmentId: dept.departmentId,
                    departmentName: dept.departmentName,
                    semesterId: sem.semesterId,
                    semesterName: sem.semesterName,
                    semesterNumber: sem.semesterNumber
                  });
                }
              }
            }
          }

          // 2nd pass — find all courses taught by this teacher
          for (const dept of depts) {
            for (const sem of dept.semesters || []) {
              for (const course of sem.courses || []) {
                const matchById =
                  course.assignedTeacherId !== undefined &&
                  course.assignedTeacherId !== null &&
                  knownTeacherIds.has(String(course.assignedTeacherId));
                const matchByName =
                  targetName &&
                  (course.assignedTeacherName || "").trim().toLowerCase() === targetName;

                if (matchById || matchByName) {
                  addCourse(
                    course,
                    dept.departmentName,
                    sem.semesterName,
                    dept.departmentId,
                    sem.semesterId
                  );
                  addEnrollment({
                    teacherId: course.assignedTeacherId ?? primaryTeacher.teacherId,
                    teacherName: course.assignedTeacherName || primaryTeacher.teacherName,
                    role: primaryTeacher.role || "Teacher",
                    departmentId: dept.departmentId,
                    departmentName: dept.departmentName,
                    semesterId: sem.semesterId,
                    semesterName: sem.semesterName,
                    semesterNumber: sem.semesterNumber
                  });
                }
              }
            }
          }
        }
      }
    } catch {
      // fallback — primary data still shows
    }

    setTeacherEnrollments(Array.from(enrollmentsMap.values()));
    setAssignedCourses(Array.from(coursesMap.values()));
  };

  const syncUserAndFetchData = async (currentUser) => {
    setError("");
    setMatchedObject(null);
    setTeacherEnrollments([]);
    setAssignedCourses([]);
    setActiveUser(currentUser);

    if (!currentUser) {
      setFirestoreRole("");
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const snap = await getDoc(doc(db, "users", currentUser.uid));
      const userRole = snap.exists() ? snap.data().role || "" : "";
      setFirestoreRole(userRole);

      const res = await fetch(
        `${USER_BY_UID_API}?uid=${encodeURIComponent(currentUser.uid)}`
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Is UID se koi record match nahi hua.");
      } else {
        setMatchedObject(data);
        if (data.recordType === "teacher" || userRole === "teacher") {
          await buildTeacherMultiDeptData(data);
        }
      }
    } catch (err) {
      setError("Firebase ya C++ backend se data load nahi ho saka.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let primaryUser = auth.currentUser;
    let secondaryUser = secondaryAuth.currentUser;

    const handleAuthUpdate = () => {
      const targetUser = secondaryUser || primaryUser || null;
      syncUserAndFetchData(targetUser);
    };

    const unsubPrimary = onAuthStateChanged(auth, (u) => {
      primaryUser = u;
      handleAuthUpdate();
    });

    const unsubSecondary = onAuthStateChanged(secondaryAuth, (u) => {
      secondaryUser = u;
      handleAuthUpdate();
    });

    return () => {
      unsubPrimary();
      unsubSecondary();
    };
  }, []);

  if (loading) return <p className="up-message">Loading...</p>;
  if (!activeUser) return <p className="up-message">Please login with Firebase.</p>;

  if (firestoreRole === "admin") {
    return children || <p className="up-message">Admin View</p>;
  }

  const isTeacher = matchedObject?.recordType === "teacher" || firestoreRole === "teacher";
  const studentCourses = Array.isArray(matchedObject?.courses) ? matchedObject.courses : [];

  return (
    <div className="up-container">
      <h2>Logged-in User Record</h2>
      <div className="up-info">
        <p><strong>Firebase UID:</strong> {activeUser.uid}</p>
        <p><strong>Email:</strong> {activeUser.email || "N/A"}</p>
        <p><strong>Firestore Role:</strong> {firestoreRole || "Not set"}</p>
      </div>

      {error && <p className="up-error">{error}</p>}

      {matchedObject && (
        <div className="up-card">
          <h3>{matchedObject.studentName || matchedObject.teacherName}</h3>
          <p><strong>Record Type:</strong> {matchedObject.recordType}</p>

          {isTeacher ? (
            <>
              <p><strong>Primary Teacher ID:</strong> {matchedObject.teacherId ?? "N/A"}</p>
              <p><strong>Role Code:</strong> {matchedObject.role || "Teacher"}</p>

              <div className="up-section">
                <h4>Departments &amp; Semesters ({teacherEnrollments.length})</h4>
                {teacherEnrollments.length > 0 ? (
                  <table className="up-table">
                    <thead>
                      <tr>
                        <th className="up-th">Department</th>
                        <th className="up-th">Semester</th>
                        <th className="up-th">Teacher ID</th>
                      </tr>
                    </thead>
                    <tbody>
                      {teacherEnrollments.map((enr, idx) => (
                        <tr key={idx}>
                          <td className="up-td">{enr.departmentName} (ID: {enr.departmentId})</td>
                          <td className="up-td">{enr.semesterName} (ID: {enr.semesterId})</td>
                          <td className="up-td">{enr.teacherId ?? "N/A"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="up-empty">Koi department record nahi mila.</p>
                )}
              </div>

              <div className="up-section" style={{ marginTop: 18 }}>
                <h4>All Assigned Courses ({assignedCourses.length})</h4>
                {assignedCourses.length > 0 ? (
                  <table className="up-table">
                    <thead>
                      <tr>
                        <th className="up-th">Course ID</th>
                        <th className="up-th">Course Name</th>
                        <th className="up-th">Department</th>
                        <th className="up-th">Semester</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assignedCourses.map((course, idx) => (
                        <tr key={idx}>
                          <td className="up-td">{course.courseId}</td>
                          <td className="up-td">{course.courseName}</td>
                          <td className="up-td">{course.departmentName || "N/A"}</td>
                          <td className="up-td">{course.semesterName || "N/A"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="up-empty">
                    Kisi bhi department mein abhi koi course assign nahi hua.
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <p><strong>Student ID:</strong> {matchedObject.studentId ?? "N/A"}</p>
              <p><strong>Roll / Role Code:</strong> {matchedObject.role}</p>
              <p><strong>Department:</strong> {matchedObject.departmentName} (ID: {matchedObject.departmentId})</p>
              <p>
                <strong>Semester:</strong> {matchedObject.semesterName}
                {" "}(Sem #{matchedObject.semesterNumber}, ID: {matchedObject.semesterId})
              </p>

              {studentCourses.length > 0 && (
                <div className="up-section">
                  <h4>Enrolled Courses</h4>
                  <table className="up-table">
                    <thead>
                      <tr>
                        <th className="up-th">Course ID</th>
                        <th className="up-th">Course Name</th>
                        <th className="up-th">Teacher ID</th>
                        <th className="up-th">Assigned Teacher</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentCourses.map((course) => (
                        <tr key={course.courseId}>
                          <td className="up-td">{course.courseId}</td>
                          <td className="up-td">{course.courseName}</td>
                          <td className="up-td">{course.assignedTeacherId}</td>
                          <td className="up-td">{course.assignedTeacherName}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}