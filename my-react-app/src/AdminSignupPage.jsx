import { useState } from "react";
import { createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { secondaryAuth, db } from "./firebaseConfig";
import "./AdminSignupPage.css";

export default function AdminSignupPage({ departments = [], onCreated }) {
  const [roleType, setRoleType] = useState("student"); // "student" | "teacher"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [savedUid, setSavedUid] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const semesters =
    departments.find((d) => String(d.id) === String(departmentId))?.semesters || [];

  async function handleSignup(e) {
    e.preventDefault();
    setMessage("");
    setError("");
    setSavedUid("");

    try {
      setLoading(true);

      // 1. Firebase Auth mein naya user banao (Admin session safe rahega)
      const cred = await createUserWithEmailAndPassword(
        secondaryAuth,
        email.trim(),
        password
      );
      const uid = cred.user.uid;
      await signOut(secondaryAuth).catch(() => {});

      const trimmedName = name.trim();
      const trimmedEmail = email.trim();
      const deptNum = Number(departmentId);
      const semNum = Number(semesterId);

      // 2. Firestore 'users' collection mein profile save karo (C++ backend touch nahi hoga)
      await setDoc(doc(db, "users", uid), {
        uid,
        name: trimmedName,
        email: trimmedEmail,
        role: roleType,
        departmentId: deptNum,
        semesterId: semNum
      });

      setSavedUid(uid);
      setMessage(
        `${roleType === "student" ? "Student" : "Teacher"} (${trimmedName}) ka Firebase account ban gaya! UID: ${uid}`
      );

      setName("");
      setEmail("");
      setPassword("");
      await onCreated?.(uid);
    } catch (err) {
      await signOut(secondaryAuth).catch(() => {});
      setError(err.message || "Sign up mein masla aaya.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="nx-dashboard">
      <header className="nx-topbar">
        <div className="nx-brand">
          <div className="nx-logo-mark">+</div>
          <div>
            <span className="nx-kicker">FIREBASE REGISTRATION</span>
            <h1>Sign Up Student / Teacher</h1>
          </div>
        </div>
      </header>

      {message && (
        <div className="nx-toast nx-toast-success">
          <span>✓</span>
          <p>{message}</p>
        </div>
      )}

      {error && (
        <div className="nx-toast nx-toast-error">
          <span>!</span>
          <p>{error}</p>
        </div>
      )}

      <section className="nx-panel">
        <div className="nx-tabs">
          <button
            type="button"
            className={`nx-tab ${roleType === "student" ? "active" : ""}`}
            onClick={() => setRoleType("student")}
          >
            + Sign Up Student
          </button>
          <button
            type="button"
            className={`nx-tab ${roleType === "teacher" ? "active" : ""}`}
            onClick={() => setRoleType("teacher")}
          >
            + Sign Up Teacher
          </button>
        </div>

        <form className="nx-form" onSubmit={handleSignup}>
          <div className="nx-form-row">
            <div className="nx-field">
              <label>Full Name</label>
              <input
                type="text"
                placeholder={roleType === "student" ? "e.g. Muhammad Nouman" : "e.g. Dr. Ayesha Khan"}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="nx-field">
              <label>Department</label>
              <select
                value={departmentId}
                onChange={(e) => {
                  setDepartmentId(e.target.value);
                  setSemesterId("");
                }}
                required
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="nx-form-row">
            <div className="nx-field">
              <label>Semester</label>
              <select
                value={semesterId}
                onChange={(e) => setSemesterId(e.target.value)}
                required
                disabled={!departmentId}
              >
                <option value="">Select Semester</option>
                {semesters.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="nx-field">
              <label>Email</label>
              <input
                type="email"
                placeholder="user@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="nx-form-row">
            <div className="nx-field">
              <label>Password</label>
              <input
                type="password"
                minLength={6}
                placeholder="Set password (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {savedUid && (
            <div className="nx-field">
              <label>Saved Firebase UID</label>
              <input type="text" readOnly value={savedUid} />
            </div>
          )}

          <button className="nx-primary-btn" type="submit" disabled={loading}>
            {loading
              ? "Creating Account..."
              : `Sign Up ${roleType === "student" ? "Student" : "Teacher"}`}
          </button>
        </form>
      </section>
    </div>
  );
}
