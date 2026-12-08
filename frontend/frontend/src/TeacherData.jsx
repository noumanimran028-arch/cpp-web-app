/*
import { useState } from "react";
import "./StudentData.css";
import API_URL from "./api";
function TeacherData() {

    const [formData, setFormData] = useState({
        uid: "",
        progressRate: "",
        report: ""
    });

    const [message, setMessage] = useState("");
    const [teachers, setTeachers] = useState([]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(
                `${API_URL}/api/teacher/progress`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json"
                  },
                  body: JSON.stringify({
                    ...formData,
                    progressRate: Number(formData.progressRate)
                  })
                }
              );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            setMessage("Teacher progress added successfully!");

            setTeachers((previous) => {
                const updated = previous.filter(
                    (teacher) => teacher.uid !== result.uid
                );

                return [...updated, result];
            });

            setFormData({
                uid: "",
                progressRate: "",
                report: ""
            });

        } catch (error) {
            setMessage(error.message);
        }
    };

    return (
        <div>

            <h2>Add Teacher Progress Report</h2>

            <form onSubmit={handleSubmit}>

                <div className="cont">

                    <div className="box">
                        <input
                            type="text"
                            name="uid"
                            placeholder="Teacher UID"
                            value={formData.uid}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="box">
                        <input
                            type="number"
                            name="progressRate"
                            placeholder="Progress Rate (%)"
                            value={formData.progressRate}
                            onChange={handleChange}
                            min="0"
                            max="100"
                            required
                        />
                    </div>

                    <div className="box">
                        <textarea
                            name="report"
                            placeholder="Teacher Progress Report"
                            value={formData.report}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="box">
                        <button className="btn1" type="submit">
                            Add Progress
                        </button>
                    </div>

                </div>

            </form>

            <p>{message}</p>

            <hr />

            <h2>Teacher Progress Reports</h2>

            {teachers.map((teacher) => (
                <div key={teacher.uid}>
                    <p>UID: {teacher.uid}</p>
                    <p>Progress Rate: {teacher.progressRate}%</p>
                    <p>Report: {teacher.report}</p>
                    <hr />
                </div>
            ))}

        </div>
    );
}

export default TeacherData;
*/








import { useState } from "react";
import "./TeacherData.css";
import API_URL from "./api";

function TeacherData() {

    const [formData, setFormData] = useState({
        uid: "",
        progressRate: "",
        report: ""
    });

    const [message, setMessage] = useState("");
    const [teachers, setTeachers] = useState([]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(
                `${API_URL}/api/teacher/progress`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        ...formData,
                        progressRate: Number(formData.progressRate)
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            setMessage("Teacher progress added successfully!");

            setTeachers((previous) => {
                const updated = previous.filter(
                    (teacher) => teacher.uid !== result.uid
                );

                return [...updated, result];
            });

            setFormData({
                uid: "",
                progressRate: "",
                report: ""
            });

        } catch (error) {
            setMessage(error.message);
        }
    };

    return (
        <div className="teacher-data-page">

            <div className="teacher-data-container">

                <div className="teacher-data-heading">
                    <h1>Add Teacher Progress Report</h1>
                    <p>Submit and manage teacher progress reports.</p>
                </div>

                <div className="teacher-progress-card">

                    <form onSubmit={handleSubmit}>

                        <div className="teacher-progress-form">

                            <div className="teacher-progress-input">
                                <label htmlFor="teacher-uid">
                                    Teacher UID
                                </label>

                                <input
                                    id="teacher-uid"
                                    type="text"
                                    name="uid"
                                    placeholder="Enter teacher UID"
                                    value={formData.uid}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="teacher-progress-input">
                                <label htmlFor="progress-rate">
                                    Progress Rate (%)
                                </label>

                                <input
                                    id="progress-rate"
                                    type="number"
                                    name="progressRate"
                                    placeholder="Enter progress rate"
                                    value={formData.progressRate}
                                    onChange={handleChange}
                                    min="0"
                                    max="100"
                                    required
                                />
                            </div>

                            <div className="teacher-progress-input">
                                <label htmlFor="teacher-report">
                                    Progress Report
                                </label>

                                <textarea
                                    id="teacher-report"
                                    name="report"
                                    placeholder="Enter teacher progress report"
                                    value={formData.report}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <button
                                className="teacher-progress-btn"
                                type="submit"
                            >
                                Add Progress
                            </button>

                        </div>

                    </form>

                    {message && (
                        <p className="teacher-progress-message">
                            {message}
                        </p>
                    )}

                </div>

                <div className="teacher-reports-section">

                    <h2>Teacher Progress Reports</h2>

                    {teachers.length === 0 ? (

                        <p className="teacher-empty-message">
                            No teacher progress reports added yet.
                        </p>

                    ) : (

                        <div className="teacher-reports-list">

                            {teachers.map((teacher) => (

                                <div
                                    className="teacher-report-item"
                                    key={teacher.uid}
                                >

                                    <div className="teacher-report-header">
                                        <div>
                                            <span>Teacher UID</span>
                                            <p>{teacher.uid}</p>
                                        </div>

                                        <div>
                                            <span>Progress Rate</span>
                                            <p>{teacher.progressRate}%</p>
                                        </div>
                                    </div>

                                    <div className="teacher-report-description">
                                        <span>Progress Report</span>
                                        <p>{teacher.report}</p>
                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
}

export default TeacherData;
