
import { useEffect, useState } from "react";
import API_URL from "./api";
import "./SDashboard.css";
import Data from './Data';
function SDashboard({ user }) {
  const [cppData, setCppData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMarks = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/student/marks/${user.uid}`
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Student marks not found."
          );
        }

        if (result.uid !== user.uid) {
          throw new Error("UID does not match.");
        }

        setCppData(result);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (user?.uid) {
      fetchMarks();
    }
  }, [user?.uid]);

  return (
    <div className="student-dashboard-page">
      <div className="student-dashboard-container">

        <div className="student-dashboard-header">
          <h1>Student Dashboard</h1>
          <p>Welcome to your NexoraLMS student portal.</p>
        </div>

        <div className="student-welcome-card">
          <div>
            <span className="student-welcome-label">
              Welcome Back
            </span>

            <h2>
              {user?.displayName || user?.email}
            </h2>

            <p>Keep learning and achieve your goals.</p>
          </div>

          <div className="student-role-badge">
            Student
          </div>
        </div>

        <div className="student-account-card">
          <h2>My Account</h2>

          <div className="student-account-details">

            <div className="student-detail-item">
              <span>Email Address</span>
              <strong>{user?.email}</strong>
            </div>

            <div className="student-detail-item">
              <span>User ID</span>
              <strong>{user?.uid}</strong>
            </div>

            <div className="student-detail-item">
              <span>Account Role</span>
              <strong>Student</strong>
            </div>

          </div>
        </div>

        <div className="student-marks-card">
          <div className="student-marks-header">
            <h2>My Academic Results</h2>
            <p>Check your latest marks and academic performance.</p>
          </div>

          {/*loading && (
            <div className="student-dashboard-status">
              Loading marks...
            </div>
          )*/}

          {loading && (
          <Data />
          )
          }
          {error && (
            <div className="student-dashboard-error">
              {error}
            </div>
          )}

          {!loading && !error && cppData && (
            <div className="student-marks-content">

              <div className="student-result-grid">

                <div className="student-result-item">
                  <span>Obtained Marks</span>
                  <strong>{cppData.obtainedMarks}</strong>
                </div>

                <div className="student-result-item">
                  <span>Total Marks</span>
                  <strong>{cppData.totalMarks}</strong>
                </div>

                <div className="student-result-item student-percentage-item">
                  <span>Percentage</span>
                  <strong>
                    {Number(cppData.percent).toFixed(2)}%
                  </strong>
                </div>

              </div>

              <div className="student-result-progress">
                <div className="student-result-progress-header">
                  <span>Overall Performance</span>
                  <strong>
                    {Number(cppData.percent).toFixed(2)}%
                  </strong>
                </div>

                <div className="student-result-progress-bar">
                  <div
                    className="student-result-progress-fill"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, Number(cppData.percent) || 0)
                      )}%`
                    }}
                  ></div>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}

export default SDashboard;
