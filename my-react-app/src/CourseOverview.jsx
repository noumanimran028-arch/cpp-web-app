import React, { useState, useEffect } from "react";

const SUMMARY_API = "http://localhost:8080/api/course-summary";

export default function CourseOverview() {
  const [summaryData, setSummaryData] = useState([]);
  const [selectedDeptId, setSelectedDeptId] = useState("");
  const [error, setError] = useState("");

  const fetchSummary = async (deptId = "") => {
    setError("");
    try {
      const url = deptId
        ? `${SUMMARY_API}?departmentId=${encodeURIComponent(deptId)}`
        : SUMMARY_API;
      const res = await fetch(url);
      const data = await res.json();
      setSummaryData(Array.isArray(data) ? data : []);
    } catch (err) {
      setError("C++ backend se course summary load nahi ho saki.");
    }
  };

  useEffect(() => {
    fetchSummary(selectedDeptId);
  }, [selectedDeptId]);

  const grandTotal = summaryData.reduce(
    (sum, dept) => sum + (dept.totalCourses || 0),
    0
  );

  return (
    <div style={styles.container}>
      <div style={styles.topBar}>
        <h2>Course Summary (C++ Backend)</h2>
        <button
          type="button"
          onClick={() => fetchSummary(selectedDeptId)}
          style={styles.refreshBtn}
        >
          Refresh
        </button>
      </div>

      {error && <p style={styles.error}>{error}</p>}

      <div style={styles.filterRow}>
        <select
          value={selectedDeptId}
          onChange={(e) => setSelectedDeptId(e.target.value)}
          style={styles.select}
        >
          <option value="">All Departments</option>
          {summaryData.map((dept) => (
            <option key={dept.departmentId} value={dept.departmentId}>
              {dept.departmentName} (ID: {dept.departmentId})
            </option>
          ))}
        </select>

        <span style={styles.badge}>
          Total Assigned Courses: <strong>{grandTotal}</strong>
        </span>
      </div>

      {summaryData.map((dept) => (
        <div key={dept.departmentId} style={styles.card}>
          <h3>
            {dept.departmentName} (ID: {dept.departmentId}) — {dept.totalCourses}{" "}
            Courses
          </h3>

          {(dept.semesters || []).length === 0 ? (
            <p style={styles.muted}>
              Is department ke kisi semester mein koi course assign nahi hua.
            </p>
          ) : (
            dept.semesters.map((sem) => (
              <div key={sem.semesterId} style={styles.semBox}>
                <h4>
                  {sem.semesterName} (ID: {sem.semesterId})
                </h4>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Course ID</th>
                      <th style={styles.th}>Course Name</th>
                      <th style={styles.th}>Assigned Teacher</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(sem.courses || []).map((c) => (
                      <tr key={c.courseId}>
                        <td style={styles.td}>{c.courseId}</td>
                        <td style={styles.td}>{c.courseName}</td>
                        <td style={styles.td}>
                          {c.assignedTeacherName
                            ? `${c.assignedTeacherName} (ID: ${c.assignedTeacherId})`
                            : "Not Assigned"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))
          )}
        </div>
      ))}
    </div>
  );
}

const styles = {
  container: { maxWidth: "850px", margin: "20px auto", padding: "20px", fontFamily: "sans-serif" },
  topBar: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" },
  refreshBtn: { padding: "8px 14px", backgroundColor: "#0f172a", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" },
  filterRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", gap: "10px", flexWrap: "wrap" },
  select: { padding: "8px 12px", fontSize: "14px" },
  badge: { backgroundColor: "#e0f2fe", color: "#0369a1", padding: "8px 12px", borderRadius: "4px" },
  card: { border: "1px solid #cbd5e1", borderRadius: "8px", padding: "16px", marginBottom: "16px", backgroundColor: "#fff" },
  semBox: { marginTop: "12px", paddingTop: "10px", borderTop: "1px dashed #e2e8f0" },
  table: { width: "100%", borderCollapse: "collapse", marginTop: "6px" },
  th: { border: "1px solid #ddd", padding: "8px 12px", backgroundColor: "#f8fafc", textAlign: "left" },
  td: { border: "1px solid #ddd", padding: "8px 12px" },
  muted: { color: "#64748b" },
  error: { color: "#b91c1c", fontWeight: "bold" },
};
