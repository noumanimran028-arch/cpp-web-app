
/*import { useState } from "react";
import "./StudentData.css";
import API_URL from "./api";
function StudentData() {

    const [formData, setFormData] = useState({
        uid: "",
        obtainedMarks: "",
        totalMarks: ""
    });

    const [message, setMessage] = useState("");
    const [students, setStudents] = useState([]);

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
                `${API_URL}/api/student/marks`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json"
                  },
                  body: JSON.stringify({
                    ...formData,
                    obtainedMarks: Number(formData.obtainedMarks),
                    totalMarks: Number(formData.totalMarks)
                  })
                }
              );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            setMessage("Student marks added successfully!");

            setStudents((previous) => {
                const updated = previous.filter(
                    (student) => student.uid !== result.uid
                );

                return [...updated, result];
            });

            setFormData({
                uid: "",
                obtainedMarks: "",
                totalMarks: ""
            });

        } catch (error) {
            setMessage(error.message);
        }
    };

    return (
        <div>

            <h2>Add Student Marks</h2>

            <form onSubmit={handleSubmit}>

                <div className="cont">

                    <div className="box">
                        <input
                            type="text"
                            name="uid"
                            placeholder="Student UID"
                            value={formData.uid}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="box">
                        <input
                            type="number"
                            name="obtainedMarks"
                            placeholder="Obtained Marks"
                            value={formData.obtainedMarks}
                            onChange={handleChange}
                            min="0"
                            required
                        />
                    </div>

                    <div className="box">
                        <input
                            type="number"
                            name="totalMarks"
                            placeholder="Total Marks"
                            value={formData.totalMarks}
                            onChange={handleChange}
                            min="1"
                            required
                        />
                    </div>

                    <div className="box">
                        <button className="btn1" type="submit">
                            Add Marks
                        </button>
                    </div>

                </div>

            </form>

            <p>{message}</p>

            <hr />

            <h2>Added Student Marks</h2>

            {students.map((student) => (
                <div key={student.uid}>
                    <p>UID: {student.uid}</p>
                    <p>Obtained Marks: {student.obtainedMarks}</p>
                    <p>Total Marks: {student.totalMarks}</p>
                    <hr />
                </div>
            ))}

        </div>
    );
}

export default StudentData;
*/



import { useState } from "react";
import "./StudentData.css";
import API_URL from "./api";

function StudentData() {

    const [formData, setFormData] = useState({
        uid: "",
        obtainedMarks: "",
        totalMarks: ""
    });

    const [message, setMessage] = useState("");
    const [students, setStudents] = useState([]);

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
                `${API_URL}/api/student/marks`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        ...formData,
                        obtainedMarks: Number(formData.obtainedMarks),
                        totalMarks: Number(formData.totalMarks)
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            setMessage("Student marks added successfully!");

            setStudents((previous) => {
                const updated = previous.filter(
                    (student) => student.uid !== result.uid
                );

                return [...updated, result];
            });

            setFormData({
                uid: "",
                obtainedMarks: "",
                totalMarks: ""
            });

        } catch (error) {
            setMessage(error.message);
        }
    };

    return (
        <div className="student-data-page">

            <div className="student-data-container">

                <div className="student-data-heading">
                    <h1>Add Student Marks</h1>
                    <p>Enter student UID and marks details below.</p>
                </div>

                <div className="student-marks-card">

                    <form onSubmit={handleSubmit}>

                        <div className="student-marks-form">

                            <div className="student-marks-input">
                                <label htmlFor="student-uid">
                                    Student UID
                                </label>

                                <input
                                    id="student-uid"
                                    type="text"
                                    name="uid"
                                    placeholder="Enter student UID"
                                    value={formData.uid}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="student-marks-input">
                                <label htmlFor="obtained-marks">
                                    Obtained Marks
                                </label>

                                <input
                                    id="obtained-marks"
                                    type="number"
                                    name="obtainedMarks"
                                    placeholder="Enter obtained marks"
                                    value={formData.obtainedMarks}
                                    onChange={handleChange}
                                    min="0"
                                    required
                                />
                            </div>

                            <div className="student-marks-input">
                                <label htmlFor="total-marks">
                                    Total Marks
                                </label>

                                <input
                                    id="total-marks"
                                    type="number"
                                    name="totalMarks"
                                    placeholder="Enter total marks"
                                    value={formData.totalMarks}
                                    onChange={handleChange}
                                    min="1"
                                    required
                                />
                            </div>

                            <button
                                className="student-marks-btn"
                                type="submit"
                            >
                                Add Marks
                            </button>

                        </div>

                    </form>

                    {message && (
                        <p className="student-marks-message">
                            {message}
                        </p>
                    )}

                </div>

                <div className="student-added-section">

                    <h2>Added Student Marks</h2>

                    {students.length === 0 ? (
                        <p className="student-empty-message">
                            No student marks added yet.
                        </p>
                    ) : (

                        <div className="student-marks-list">

                            {students.map((student) => (

                                <div
                                    className="student-marks-item"
                                    key={student.uid}
                                >

                                    <div>
                                        <span>Student UID</span>
                                        <p>{student.uid}</p>
                                    </div>

                                    <div>
                                        <span>Obtained Marks</span>
                                        <p>{student.obtainedMarks}</p>
                                    </div>

                                    <div>
                                        <span>Total Marks</span>
                                        <p>{student.totalMarks}</p>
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

export default StudentData;




