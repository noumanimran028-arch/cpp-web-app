/*import { useState } from "react";
import "./App.css";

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
*/


 //Old method of name and status


/*
import { useState } from "react";
import Login from './Login';
import SignUp from './SignUp';
import CreateStudent from "./CreateStudent";
function App() {

    const [name, setName] = useState("");
    const [status, setStatus] = useState("Present");
    const [student, setStudent] = useState(null);

    const sendData = async () => {

        const response = await fetch("http://localhost:8080/api/student", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name: name,
                status: status
            })

        });

        const data = await response.json();
        
        setStudent(data);

        console.log(data);
        

    };

    return (

        <div>
                  <CreateStudent />

            <h1>Student Form</h1>

            <input
                type="text"
                placeholder="Enter Student Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
            />

            <br /><br />

            <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
            >
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
            </select>

            <br /><br />

            <button onClick={sendData}>
                Submit
            </button>

            {student && (
                <div>
                    <h2>Student Details</h2>
                    <p>Name: {student.name}</p>
                    <p>Status: {student.status}</p>
                </div>
            )}
        <SignUp />
        <Login />
        </div>

    );

}

export default App;









/*
import { useState, useEffect } from "react";

function App() {

    const [name, setName] = useState("");
    const [status, setStatus] = useState("");

    const [students, setStudents] = useState([]);
    const [message, setMessage] = useState("");

    // Get All Students
    const getStudents = async () => {

        try {

            const response = await fetch(
                "http://localhost:8080/api/students"
            );

            const data = await response.json();

            setStudents(data);

        }
        catch (error) {

            console.log(error);

        }

    };

    // Load Students When Component Mounts
    useEffect(() => {

        getStudents();

    }, []);

    // Add Student
    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            const response = await fetch(
                "http://localhost:8080/api/student",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        status
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            setMessage("Student added successfully!");

            setName("");
            setStatus("");

            // Refresh Students List
            getStudents();

        }
        catch (error) {

            setMessage(error.message);

        }

    };

    return (

        <div>

            <h2>Add New Student</h2>

            <form onSubmit={handleSubmit}>

                <input
                    type="text"
                    placeholder="Student Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                <input
                    type="text"
                    placeholder="Student Status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    required
                />

                <button type="submit">
                    Add Student
                </button>

            </form>

            <p>{message}</p>

            <hr />

            <h2>All Students</h2>

            {students.length === 0 ? (

                <p>No students available.</p>

            ) : (

                students.map((student, index) => (

                    <div key={index}>

                        <h3>Student {index + 1}</h3>

                        <p>Name: {student.name}</p>

                        <p>Status: {student.status}</p>

                        <hr />

                    </div>

                ))

            )}

        </div>

    );

}

export default App;
*/

import { BrowserRouter } from "react-router-dom";
import Navbar from "./Navbar";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
    </BrowserRouter>
  );
}