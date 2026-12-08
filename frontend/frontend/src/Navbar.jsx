
import { useState, useEffect } from "react";

import {
  Route,
  Routes,
  Navigate,
  NavLink,
  useNavigate
} from "react-router-dom";

import {
  doc,
  getDoc
} from "firebase/firestore";

import {
  onAuthStateChanged,
  signOut
} from "firebase/auth";

import { auth, db } from "./firebase";

import ProtectedRoute from "./ProtectedRoute";
import ADashboard from "./ADashboard";
import CreateStudent from "./CreateStudent";
import CreateTeacher from "./CreateTeacher";
import Login from "./Login";
import StudentData from "./StudentData";
import TeacherData from "./TeacherData";
import FetchUsers from "./FetchUsers";
import SignUp from "./SignUp";

import SDashboard from "./SDashboard";
import TDashboard from "./TDashboard";
import Landing from "./Landing";
import Data from "./Data";
import "./Navbar.css";


export default function Navbar() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // Firebase Authentication Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
        setLoading(true);

        try {
          if (currentUser) {
            const userRef = doc(db, "users", currentUser.uid);
            const snapshot = await getDoc(userRef);

            if (snapshot.exists()) {
              setUser(currentUser);
              setRole(snapshot.data().role);
            } else {
              setUser(null);
              setRole("");
              await signOut(auth);
            }
          } else {
            setUser(null);
            setRole("");
          }
        } catch (error) {
          console.log("Authentication Error:", error);
          setUser(null);
          setRole("");
        } finally {
          setLoading(false);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  // Logout Function
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/", { replace: true });
    } catch (error) {
      console.log("Logout Error:", error);
    }
  };

  if (loading) {
    return <Data />;
  }

  return (
    <div>

      <nav className="navbar">

        <h2 className="logo">
          NEXORA
        </h2>
        <div className="nav-links">

{/* Home / Dashboard */}
<NavLink to={user ? "/dashboard" : "/"}>
  {user ? "Dashboard" : "Home"}
</NavLink>

{!user && (
  <NavLink to="/login">
    Login
  </NavLink>
)}

{user && role === "admin" && (
  <>
    <NavLink to="/createStudent">
      Student sign up
    </NavLink>

    <NavLink to="/createTeacher">
     Teacher sign up
    </NavLink>

    <NavLink to="/studentData">
      Add student +
    </NavLink>

    <NavLink to="/teacherData">
      Add teacher +
    </NavLink>

    <NavLink to="/fetchUsers">
      See Roles
    </NavLink>

    <NavLink to="/signUp">
      Sign Up
    </NavLink>
  </>
)}

{user && (role === "student" || role === "teacher") && (
  <span>
    Welcome {user.displayName || user.email}
  </span>
)}

{user && (
  <button
    onClick={handleLogout}
    className="get-started"
  >
    Logout
  </button>
)}

</div>

      </nav>

      <div className="navbar-spacer">
        <nav className="navbar">
          Navbar Spacer
        </nav>
      </div>

      <div className="nav-content">

        <Routes>

          {/* Home Page - First Page */}
          {/* Home Page */}
<Route
  path="/"
  element={
    user ? (
      <Navigate to="/dashboard" replace />
    ) : (
      <Landing />
    )
  }
/>

          {/* Login Route */}
          <Route
            path="/login"
            element={
              user
                ? <Navigate to="/dashboard" replace />
                : <Login />
            }
          />

          {/* Admin Routes */}

          <Route
            path="/createStudent"
            element={
              <ProtectedRoute
                user={user}
                role={role}
                loading={loading}
                allowedRoles={["admin"]}
              >
                <CreateStudent />
              </ProtectedRoute>
            }
          />

          <Route
            path="/createTeacher"
            element={
              <ProtectedRoute
                user={user}
                role={role}
                loading={loading}
                allowedRoles={["admin"]}
              >
                <CreateTeacher />
              </ProtectedRoute>
            }
          />

          <Route
            path="/studentData"
            element={
              <ProtectedRoute
                user={user}
                role={role}
                loading={loading}
                allowedRoles={["admin"]}
              >
                <StudentData />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacherData"
            element={
              <ProtectedRoute
                user={user}
                role={role}
                loading={loading}
                allowedRoles={["admin"]}
              >
                <TeacherData />
              </ProtectedRoute>
            }
          />

          <Route
            path="/fetchUsers"
            element={
              <ProtectedRoute
                user={user}
                role={role}
                loading={loading}
                allowedRoles={["admin"]}
              >
                <FetchUsers />
              </ProtectedRoute>
            }
          />

          <Route
            path="/signUp"
            element={
              <ProtectedRoute
                user={user}
                role={role}
                loading={loading}
                allowedRoles={["admin"]}
              >
                <SignUp />
              </ProtectedRoute>
            }
          />

          {/* Role Based Dashboard */}
          <Route
            path="/dashboard"
            element={
              !user ? (
                <Navigate to="/login" replace />
              ) : role === "admin" ? (
                <ADashboard user={user} />
              ) : role === "student" ? (
                <SDashboard user={user} />
              ) : role === "teacher" ? (
                <TDashboard user={user} />
              ) : (
                <p>Role not assigned. Contact Admin.</p>
              )
            }
          />

          {/* Unknown Routes */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>

      </div>

    </div>
  );
}
