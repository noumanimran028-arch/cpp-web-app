import './ADashboard.css';
function ADashboard({ user }) {
    return (
      <div className="admin-dashboard-page">
        <div className="admin-dashboard-container">
  
          <header className="admin-dashboard-header">
            <div>
              <h1>Admin Dashboard</h1>
              <p>Manage and monitor your learning management system.</p>
            </div>
  
            <span className="admin-role-badge">
              Administrator
            </span>
          </header>
  
          <section className="admin-welcome-card">
            <h2>
              Welcome, {user.displayName || "Admin"}!
            </h2>
  
            <p>
              Welcome to NexoraLMS. You have administrator access
              to the system.
            </p>
          </section>
  
          <section className="admin-account-card">
            <h2>Account Information</h2>
  
            <div className="admin-account-details">
  
              <div className="admin-detail-item">
                <span>Name</span>
                <strong>{user.displayName || "Admin"}</strong>
              </div>
  
              <div className="admin-detail-item">
                <span>Email</span>
                <strong>{user.email}</strong>
              </div>
  
              <div className="admin-detail-item">
                <span>User ID</span>
                <strong>{user.uid}</strong>
              </div>
  
              <div className="admin-detail-item">
                <span>Role</span>
                <strong>Admin</strong>
              </div>
  
            </div>
          </section>
  
        </div>
      </div>
    );
  }
  
  export default ADashboard;
  