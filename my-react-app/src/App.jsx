import { useEffect, useState, useCallback } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate, useLocation } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, secondaryAuth, db } from "./firebaseConfig";
import { getDepartments } from "./lmsApi";
import ProtectedRoute from "./ProtectedRoute";
import Login from "./Login";
import AdminDashboard from "./AdminDashboard";
import AdminSignupPage from "./AdminSignupPage";
import TeacherDashboard from "./TeacherDashboard";
import StudentDashboard from "./StudentDashboard";
import Spinner from "./Spinner";
import "./App.css";
import AdminMobileOperations from "./AdminMobileOperations";
import AdminMobileCrud from "./AdminMobileCrud";
function AppShell() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true); // desktop: open by default

  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Desktop → keep sidebar open when navigating
  // Mobile → close sidebar (drawer) when navigating
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth <= 768) {
      setSidebarOpen(false);
    }
  }, [pathname]);

  // Lock body scroll on mobile when drawer open
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth <= 768 && sidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [sidebarOpen]);

  // Auto-adjust on resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const loadRoleForUser = useCallback(async (fbUser) => {
    if (!fbUser) {
      setUser(null);
      setRole("");
      setLoading(false);
      return;
    }
    try {
      const snap = await getDoc(doc(db, "users", fbUser.uid));
      const data = snap.exists() ? snap.data() : {};
      const resolvedRole = (data.role || "").toLowerCase();
      setUser({
        uid: fbUser.uid,
        email: fbUser.email,
        name: data.name || fbUser.email?.split("@")[0] || "User",
        role: resolvedRole
      });
      setRole(resolvedRole);
    } catch (_) {
      setUser({
        uid: fbUser.uid,
        email: fbUser.email,
        name: fbUser.email?.split("@")[0] || "User",
        role: ""
      });
      setRole("");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      loadRoleForUser(fbUser || null);
    });
    return () => unsub();
  }, [loadRoleForUser]);

  const refreshDepartments = useCallback(async () => {
    if (role === "admin" && user?.uid) {
      const res = await getDepartments(user.uid).catch(() => null);
      if (res?.departments) setDepartments(res.departments);
    }
  }, [role, user?.uid]);

  useEffect(() => { refreshDepartments(); }, [refreshDepartments]);

  const handleLoginSuccess = (loggedInUser) => {
    if (!loggedInUser) {
      setUser(null);
      setRole("");
      return;
    }
    const resolvedRole = (loggedInUser.role || "").toLowerCase();
    setUser({ ...loggedInUser, role: resolvedRole });
    setRole(resolvedRole);
    if (resolvedRole === "admin") navigate("/admin", { replace: true });
    else if (resolvedRole === "teacher") navigate("/teacher", { replace: true });
    else if (resolvedRole === "student") navigate("/student", { replace: true });
  };

  const handleLogout = async () => {
    if (secondaryAuth.currentUser) await signOut(secondaryAuth).catch(() => {});
    if (auth.currentUser) await signOut(auth).catch(() => {});
    setUser(null);
    setRole("");
    setSidebarOpen(false);
    navigate("/login", { replace: true });
  };

  const homeRedirect =
    role === "admin" ? "/admin"
    : role === "teacher" ? "/teacher"
    : role === "student" ? "/student"
    : "/login";

  if (loading) {
    return (
      <div className="nx-app-shell">
        <div className="nx-app-loading">
          <Spinner text="Loading your account..." />
        </div>
      </div>
    );
  }

  return (
    <div className={`nx-app-shell ${user ? "has-sidebar" : ""} ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>

      {/* ============================================================
          MOBILE TOPBAR (only mobile — hidden on desktop via CSS)
          ============================================================ */}
      {user && (
        <header className="nx-mobile-topbar">
          <button
            type="button"
            className={`nx-mobile-toggle ${sidebarOpen ? "is-open" : ""}`}
            aria-label="Toggle navigation menu"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen((p) => !p)}
          >
            <span /><span /><span />
          </button>
          <div className="nx-mobile-brand">
            <div className="nx-mobile-brand-logo">N</div>
            <span className="nx-mobile-brand-name">NexoraLMS</span>
          </div>
          <div className="nx-mobile-user">
            <strong>{user.name || user.email}</strong>
          </div>
        </header>
      )}

      {/* ============================================================
          SIDEBAR (desktop + mobile)
          - Desktop: fixed left sidebar (260px)
          - Mobile:  slide-in drawer from left (280px)
          ============================================================ */}
      {user && (
        <>
          {/* Backdrop — mobile only */}
          <div
            className={`nx-sidebar-backdrop ${sidebarOpen ? "is-open" : ""}`}
            onClick={() => setSidebarOpen(false)}
          />

          <aside className={`nx-sidebar ${sidebarOpen ? "is-open" : ""}`}>
            <div className="nx-sidebar-header">
              <div className="nx-sidebar-brand">
                <div className="nx-sidebar-logo">N</div>
                <div className="nx-sidebar-brand-text">
                  <div className="nx-sidebar-brand-name">NexoraLMS</div>
                  <div className="nx-sidebar-brand-sub">Learning Platform</div>
                </div>
              </div>
              <button
                type="button"
                className="nx-sidebar-close"
                aria-label="Close navigation"
                onClick={() => setSidebarOpen(false)}
              >
                ×
              </button>
            </div>

            <nav className="nx-sidebar-nav" aria-label="Primary Navigation">
              <div className="nx-sidebar-section">
                <span className="nx-sidebar-section-label">MENU</span>

                {role === "admin" && (
                  <>
                    <Link
                      to="/admin"
                      className={`nx-sidebar-link ${pathname === "/admin" ? "active" : ""}`}
                      onClick={() => {
                        if (typeof window !== "undefined" && window.innerWidth <= 768) {
                          setSidebarOpen(false);
                        }
                      }}
                    >
                      <span className="nx-sidebar-icon">🏛</span>
                      <span className="nx-sidebar-link-text">Admin Dashboard</span>
                    </Link>
                    <Link
                      to="/admin/signup"
                      className={`nx-sidebar-link ${pathname === "/admin/signup" ? "active" : ""}`}
                      onClick={() => {
                        if (typeof window !== "undefined" && window.innerWidth <= 768) {
                          setSidebarOpen(false);
                        }
                      }}
                    >
                      <span className="nx-sidebar-icon">➕</span>
                      <span className="nx-sidebar-link-text">Sign Up User</span>
                    </Link>
                  </>
                )}

                {role === "teacher" && (
                  <Link
                    to="/teacher"
                    className={`nx-sidebar-link ${pathname === "/teacher" ? "active" : ""}`}
                    onClick={() => {
                      if (typeof window !== "undefined" && window.innerWidth <= 768) {
                        setSidebarOpen(false);
                      }
                    }}
                  >
                    <span className="nx-sidebar-icon">👨‍🏫</span>
                    <span className="nx-sidebar-link-text">Teacher Dashboard</span>
                  </Link>
                )}

                {role === "student" && (
                  <Link
                    to="/student"
                    className={`nx-sidebar-link ${pathname === "/student" ? "active" : ""}`}
                    onClick={() => {
                      if (typeof window !== "undefined" && window.innerWidth <= 768) {
                        setSidebarOpen(false);
                      }
                    }}
                  >
                    <span className="nx-sidebar-icon">🎓</span>
                    <span className="nx-sidebar-link-text">Student Dashboard</span>
                  </Link>
                )}
              </div>
            </nav>

            <div className="nx-sidebar-footer">
              <div className="nx-sidebar-user">
                <div className="nx-sidebar-avatar">
                  {(user.name || user.email || "U").charAt(0).toUpperCase()}
                </div>
                <div className="nx-sidebar-user-info">
                  <strong>{user.name || "User"}</strong>
                  <small>{role || "—"}</small>
                </div>
              </div>
              <button
                type="button"
                className="nx-sidebar-logout"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </aside>
        </>
      )}

      {/* ============================================================
          DESKTOP: FLOATING "SHOW SIDEBAR" BUTTON
          - Appears when sidebar closed on desktop
          ============================================================ */}
      {user && !sidebarOpen && (
        <button
          type="button"
          className="nx-desktop-show-sidebar-btn"
          aria-label="Show sidebar"
          title="Show sidebar"
          onClick={() => setSidebarOpen(true)}
        >
          ☰
        </button>
      )}

      <main className="nx-app-main">
        <Routes>
          <Route path="/" element={<Navigate to={homeRedirect} replace />} />
          <Route
            path="/login"
            element={user && role ? <Navigate to={homeRedirect} replace /> : <Login onLoginSuccess={handleLoginSuccess} />}
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute user={user} role={role} allowedRoles={["admin"]} loading={loading}>
                <AdminDashboard user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/signup"
            element={
              <ProtectedRoute user={user} role={role} allowedRoles={["admin"]} loading={loading}>
                <AdminSignupPage adminUid={user?.uid} departments={departments} onCreated={refreshDepartments} />
              </ProtectedRoute>
            }
          />
          <Route
  path="/admin"
  element={
    <ProtectedRoute user={user} role={role} allowedRoles={["admin"]} loading={loading}>
      <AdminDashboard user={user} onLogout={handleLogout} />
    </ProtectedRoute>
  }
/>

{/* ADD THESE TWO ROUTES */}
<Route
  path="/admin/mobile/operations"
  element={
    <ProtectedRoute user={user} role={role} allowedRoles={["admin"]} loading={loading}>
      <AdminMobileOperations user={user} onLogout={handleLogout} />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/mobile/crud/:type"
  element={
    <ProtectedRoute user={user} role={role} allowedRoles={["admin"]} loading={loading}>
      <AdminMobileCrud user={user} onLogout={handleLogout} />
    </ProtectedRoute>
  }
/>
          <Route
            path="/teacher"
            element={
              <ProtectedRoute user={user} role={role} allowedRoles={["teacher"]} loading={loading}>
                <TeacherDashboard user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student"
            element={
              <ProtectedRoute user={user} role={role} allowedRoles={["student"]} loading={loading}>
                <StudentDashboard user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}