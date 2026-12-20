import React, { useState, useEffect } from "react";
import "./TeacherView.css";

const DEPT_API = "http://localhost:8080/api/departments";

export default function TeacherView() {
  const [departments, setDepartments] = useState([]);
  const [departmentId, setDepartmentId] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [teacherIdInput, setTeacherIdInput] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await fetch(DEPT_API);
        const data = await res.json();
        setDepartments(Array.isArray(data) ? data : []);
      } catch (err) {
        setError("Server se data load nahi ho saka.");
      }
    };
    fetchDepartments();
  }, []);

  const selectedDept = departments.find((d) => String(d.departmentId) === String(departmentId));
  const semesters = selectedDept ? selectedDept.semesters || [] : [];
  const selectedSem = semesters.find((s) => String(s.semesterId) === String(semesterId));

  const teachers = selectedSem ? selectedSem.teachers || [] : [];
  const courses = selectedSem ? selectedSem.courses || [] : [];

  const getAssignedCourseLabel = (teacher, index) => {
    if (teacher.courseName) {
      return teacher.courseId
        ? `${teacher.courseName} (ID: ${teacher.courseId})`
        : teacher.courseName;
    }
    if (courses[index]) {
      return `${courses[index].courseName} (ID: ${courses[index].courseId})`;
    }
    return "Not Assigned Yet";
  };

  const matchedTeacher =
    teacherIdInput.trim() !== ""
      ? teachers.find((t) => String(t.teacherId) === String(teacherIdInput.trim()))
      : null;

  return (
    <div className="tv-container">
      <h2>Teacher View — Assigned Courses</h2>
      <p className="tv-subtext">
        Department aur Semester select karein taake har teacher ke saath uska assigned course nazar aaye.
      </p>

      {error && <p className="tv-error">{error}</p>}

      <div className="tv-filter-grid">
        <select
          value={departmentId}
          onChange={(e) => { setDepartmentId(e.target.value); setSemesterId(""); }}
          className="tv-input"
        >
          <option value="">-- Select Department --</option>
          {departments.map((dept) => (
            <option key={dept.departmentId} value={dept.departmentId}>
              {dept.departmentName} (ID: {dept.departmentId})
            </option>
          ))}
        </select>

        <select
          value={semesterId}
          onChange={(e) => setSemesterId(e.target.value)}
          disabled={!departmentId}
          className="tv-input"
        >
          <option value="">-- Select Semester --</option>
          {semesters.map((sem) => (
            <option key={sem.semesterId} value={sem.semesterId}>
              {sem.semesterName} (ID: {sem.semesterId})
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Optional: Teacher ID search karein"
          value={teacherIdInput}
          onChange={(e) => setTeacherIdInput(e.target.value)}
          className="tv-input"
        />
      </div>

      {teacherIdInput.trim() !== "" && selectedSem && (
        <p className={matchedTeacher ? "tv-badge-found" : "tv-badge-notfound"}>
          {matchedTeacher
            ? `Teacher ${matchedTeacher.teacherName} (ID: ${matchedTeacher.teacherId}) is semester mein maujood hai.`
            : `Teacher ID ${teacherIdInput} is semester mein nahi mila.`}
        </p>
      )}

      {selectedSem ? (
        <div className="tv-section">
          <h3>{selectedDept.departmentName} — {selectedSem.semesterName}</h3>

          <div style={{ marginTop: "16px" }}>
            <h4>Teachers & Assigned Courses ({teachers.length})</h4>
            {teachers.length === 0 ? (
              <p className="tv-empty">Is semester mein abhi koi teacher assign nahi hua.</p>
            ) : (
              <table className="tv-table">
                <thead>
                  <tr>
                    <th className="tv-th">Teacher ID</th>
                    <th className="tv-th">Teacher Name</th>
                    <th className="tv-th">Qualification</th>
                    <th className="tv-th">Assigned Course</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.map((t, index) => {
                    const isHighlighted =
                      matchedTeacher && String(matchedTeacher.teacherId) === String(t.teacherId);
                    return (
                      <tr key={t.teacherId} className={isHighlighted ? "tv-highlight" : ""}>
                        <td className="tv-td">{t.teacherId}</td>
                        <td className="tv-td">{t.teacherName}</td>
                        <td className="tv-td">{t.qualification || "-"}</td>
                        <td className="tv-td"><strong>{getAssignedCourseLabel(t, index)}</strong></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : (
        <p className="tv-empty">Pehle Department aur Semester select karein.</p>
      )}
    </div>
  );
}