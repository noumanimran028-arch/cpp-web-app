import React, { useState, useEffect, useCallback, useRef } from "react";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, secondaryAuth, db } from "./firebaseConfig";
import { adminLogin, getTeacherProfileData, getStudentProfileData } from "./lmsApi";
import Spinner from "./Spinner";
import "./Login.css";

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const requestSeqRef = useRef(0);

  const resolveUserSession = useCallback(
    async (fbUser) => {
      const seq = ++requestSeqRef.current;
      setError("");

      if (!fbUser) {
        if (seq === requestSeqRef.current) {
          setCurrentUser(null);
          setRole("");
          onLoginSuccess?.(null);
          setChecking(false);
        }
        return;
      }

      try {
        const cleanUid = (fbUser.uid || "").trim();
        const snap = await getDoc(doc(db, "users", cleanUid));
        const userData = snap.exists() ? snap.data() : {};
        const resolvedRole = String(userData.role || "").trim().toLowerCase();
        const displayName =
          userData.name || fbUser.displayName || fbUser.email?.split("@")[0] || "User";

        if (seq !== requestSeqRef.current) return;

        setCurrentUser(fbUser);
        setRole(resolvedRole);

        let backendDetails = null;
        if (resolvedRole === "admin") {
          backendDetails = await adminLogin(cleanUid);
        } else if (resolvedRole === "teacher") {
          backendDetails = await getTeacherProfileData(cleanUid);
        } else if (resolvedRole === "student") {
          backendDetails = await getStudentProfileData(cleanUid);
        } else {
          throw new Error("Role is not set in Firestore for this user.");
        }

        if (seq !== requestSeqRef.current) return;

        onLoginSuccess?.({
          uid: cleanUid,
          email: fbUser.email,
          name:
            backendDetails?.user?.name ||
            backendDetails?.teacher?.name ||
            backendDetails?.student?.name ||
            displayName,
          role: resolvedRole,
          firestoreData: userData,
          backendDetails
        });
      } catch (err) {
        if (seq !== requestSeqRef.current) return;
        setRole("");
        onLoginSuccess?.(null);
        setError(err.message || "Failed to load user data from Firestore or backend.");
      } finally {
        if (seq === requestSeqRef.current) setChecking(false);
      }
    },
    [onLoginSuccess]
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => resolveUserSession(user || null));
    return () => unsub();
  }, [resolveUserSession]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await resolveUserSession(cred.user);
      setEmail("");
      setPassword("");
    } catch (err) {
      setRole("");
      onLoginSuccess?.(null);
      setError(err.message || "Login failed. Please check your email and password.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setError("");
    requestSeqRef.current += 1;
    try {
      if (secondaryAuth.currentUser) await signOut(secondaryAuth);
      if (auth.currentUser) await signOut(auth);
      setCurrentUser(null);
      setRole("");
      onLoginSuccess?.(null);
    } catch {
      setError("Logout failed. Please try again.");
    }
  };

  if (checking) {
    return (
      <div className="lg-page">
        <div className="lg-card">
          <Spinner text="Checking session..." />
        </div>
      </div>
    );
  }

  return (
    <div className="lg-page">
      <div className="lg-card nx-page-enter">
        <div className="lg-header">
          <div className="lg-logo">N</div>
          <span className="lg-kicker">NEXORA LMS</span>
          <h2>Sign in to your account</h2>
          <p>Use your registered email and password</p>
        </div>

        {currentUser ? (
          <div className="lg-session">
            <div className="lg-row">
              <span>Signed in as</span>
              <strong>{currentUser.email}</strong>
            </div>
            <div className="lg-row">
              <span>Role</span>
              <span className="lg-role">{role || "Not set"}</span>
            </div>
            <button type="button" onClick={handleLogout} className="lg-logout">
              Logout
            </button>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="lg-form">
            <div className="lg-field">
              <label>Email address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="lg-field">
              <label>Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={loading} className="lg-submit">
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        )}

        {error && (
          <div className="lg-error" role="alert">
            <span>!</span>
            <p>{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}