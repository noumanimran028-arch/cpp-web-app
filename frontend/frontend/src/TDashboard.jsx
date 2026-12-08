
import { useEffect, useState } from "react";
import API_URL from "./api";
import "./TDashboard.css";
function TDashboard({ user }) {
  const [cppData, setCppData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/teacher/progress/${user.uid}`
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Teacher progress not found."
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
        console.log("Loading State:", loading);
      }
    };

    if (user?.uid) {
      fetchProgress();
    }
  }, [user?.uid]);

  return (
    <div className="teacher-dashboard-page">
      <div className="teacher-dashboard-container">

        <div className="teacher-dashboard-header">
          <h1>Teacher Dashboard</h1>
          <p>Welcome to your NexoraLMS teaching portal.</p>
        </div>

        <div className="teacher-welcome-card">
          <div>
            <span className="teacher-welcome-label">
              Welcome Back
            </span>

            <h2>
              {user?.displayName || user?.email}
            </h2>

            <p>Here is your account information.</p>
          </div>

          <div className="teacher-role-badge">
            Teacher
          </div>
        </div>

        <div className="teacher-account-card">
          <h2>My Account</h2>

          <div className="teacher-account-details">
            <div className="teacher-detail-item">
              <span>Email Address</span>
              <strong>{user?.email}</strong>
            </div>

            <div className="teacher-detail-item">
              <span>User ID</span>
              <strong>{user?.uid}</strong>
            </div>

            <div className="teacher-detail-item">
              <span>Account Role</span>
              <strong>Teacher</strong>
            </div>
          </div>
        </div>

        <div className="teacher-progress-card">
          <div className="teacher-progress-header">
            <h2>My Progress Report</h2>
            <p>Your latest teaching progress information.</p>
          </div>

          {!loading && !error && cppData && (
            <div className="teacher-progress-content">

              <div className="teacher-progress-rate">
                <span>Progress Rate</span>

                <strong>
                  {cppData.progressRate}%
                </strong>
              </div>

              <div className="teacher-progress-bar">
                <div
                  className="teacher-progress-fill"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, Number(cppData.progressRate) || 0)
                    )}%`
                  }}
                ></div>
              </div>

              <div className="teacher-report-box">
                <span>Progress Report</span>
                <p>{cppData.report}</p>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}

export default TDashboard;
