import { useState } from "react";
import "./App.css";

//const API_URL = "https://cppwebapp-uz88xnwl.back4.app/person";
  const API_URL = "http://localhost:8080/person";
function App() {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [attendence, setAttendence] = useState("");

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          role: role.trim(),
          attendence: Number(attendence),
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`Server Error (${res.status})`);
      }

      const data = await res.json();
      setReport(data);
    } catch (err) {
      if (err.name === "AbortError") {
        setError("C++ server ka response time out ho gaya (10s).");
      } else {
        setError("Server se connection nahi ho saka. Check karein ke server port 8080 par chal raha hai.");
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }

  return (
    <div className="container">
    <h1>Hello Muhammad Nouman</h1>
      <h2 className="title">C++ Backend + React</h2>
      <p className="subtitle">Student Record &amp; Calculation Form</p>

      <form onSubmit={handleSubmit} className="student-form">
        <input
          type="text"
          placeholder="Student Name likhein"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={loading}
          required
        />

        <input
          type="text"
          placeholder="Role / Roll Number likhein"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          disabled={loading}
          required
        />

        <input
          type="number"
          placeholder="Attendence (%) likhein"
          value={attendence}
          onChange={(e) => setAttendence(e.target.value)}
          min="0"
          max="100"
          disabled={loading}
          required
        />

        <button className="load-btn" type="submit" disabled={loading}>
          {loading ? "Calculate aur save ho raha hai..." : "Data Submit kro"}
        </button>
      </form>

      {loading && (
        <div className="spinner-wrapper">
          <div className="spinner"></div>
          <span>C++ backend data process kar raha hai...</span>
        </div>
      )}

      {!loading && error && <div className="error-box">Error: {error}</div>}

      {report && (
        <div className="report-card">
          <h4 className="card-heading">
            {loading ? "Updating Record..." : "Calculated Record:"}
          </h4>
          <div className="report-row">
            <span className="label">Name</span>
            <span className="value">{report.name}</span>
          </div>
          <div className="report-row">
            <span className="label">Role / Roll</span>
            <span className="value">{report.role}</span>
          </div>
          <div className="report-row">
            <span className="label">Attendence</span>
            <span className="badge">{report.attendence}%</span>
          </div>
          <div className="report-row">
            <span className="label">Grade</span>
            <span className="value">{report.grade}</span>
          </div>
          <div className="report-row">
            <span className="label">Status</span>
            <span className="value">{report.status}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
