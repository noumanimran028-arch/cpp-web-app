
/*import { useState } from "react";

import { db, auth, secondaryAuth } from "./firebase";

import {
  doc,
  setDoc,
  serverTimestamp
} from "firebase/firestore";

import {
  createUserWithEmailAndPassword,
  updateProfile,
  signOut
} from "firebase/auth";

function CreateTeacher() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreateTeacher = async (e) => {

    e.preventDefault();

    setMessage("");
    setError("");

    if (!name.trim() || !email.trim() || !password) {
      setError("Please fill all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    try {

      setLoading(true);

      // Step 1: Create Teacher Firebase Account
      const userCredential =
        await createUserWithEmailAndPassword(
          secondaryAuth,
          email.trim(),
          password
        );

      // Step 2: Set Teacher Display Name
      await updateProfile(userCredential.user, {
        displayName: name.trim()
      });

      // Step 3: Get Teacher UID
      const teacherUID = userCredential.user.uid;
      console.log("Default Auth UID:", auth.currentUser?.uid);
console.log("Secondary Auth UID:", secondaryAuth.currentUser?.uid);
      // Step 4: Save Teacher Role in Firestore
      await setDoc(doc(db, "users", teacherUID), {
        name: name.trim(),
        email: email.trim(),
        role: "teacher",
        createdAt: serverTimestamp()
      });

      console.log("Teacher UID:", teacherUID);

      setMessage(
        `Teacher created successfully! UID: ${teacherUID}`
      );

      // Step 5: Sign Out Secondary Auth
      await signOut(secondaryAuth);

      setName("");
      setEmail("");
      setPassword("");

    } catch (err) {

      if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered.");
      } else if (err.code === "auth/invalid-email") {
        setError("Invalid email address.");
      } else if (err.code === "auth/weak-password") {
        setError("Password must be stronger.");
      } else {
        setError(err.message);
      }

      // Sign out secondary account if it was created
      if (secondaryAuth.currentUser) {
        await signOut(secondaryAuth);
      }

    } finally {

      setLoading(false);

    }
  };

  return (

    <div>

      <h1>Create Teacher Account</h1>

      <form onSubmit={handleCreateTeacher}>

        <label>Teacher Name</label>

        <input
          type="text"
          placeholder="Enter teacher name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <br /><br />

        <label>Teacher Email</label>

        <input
          type="email"
          placeholder="Enter teacher email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <br /><br />

        <label>Password</label>

        <input
          type="password"
          placeholder="Enter teacher password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <br /><br />

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create Teacher"}
        </button>

      </form>

      {message && <p>{message}</p>}
      {error && <p>{error}</p>}

    </div>
  );
}

export default CreateTeacher;
*/






import { useState } from "react";

import { db, auth, secondaryAuth } from "./firebase";

import {
  doc,
  setDoc,
  serverTimestamp
} from "firebase/firestore";

import {
  createUserWithEmailAndPassword,
  updateProfile,
  signOut
} from "firebase/auth";

import "./CreateTeacher.css";

function CreateTeacher() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreateTeacher = async (e) => {

    e.preventDefault();

    setMessage("");
    setError("");

    if (!name.trim() || !email.trim() || !password) {
      setError("Please fill all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    try {

      setLoading(true);

      // Step 1: Create Teacher Firebase Account
      const userCredential =
        await createUserWithEmailAndPassword(
          secondaryAuth,
          email.trim(),
          password
        );

      // Step 2: Set Teacher Display Name
      await updateProfile(userCredential.user, {
        displayName: name.trim()
      });

      // Step 3: Get Teacher UID
      const teacherUID = userCredential.user.uid;

      console.log("Default Auth UID:", auth.currentUser?.uid);
      console.log("Secondary Auth UID:", secondaryAuth.currentUser?.uid);

      // Step 4: Save Teacher Role in Firestore
      await setDoc(doc(db, "users", teacherUID), {
        name: name.trim(),
        email: email.trim(),
        role: "teacher",
        createdAt: serverTimestamp()
      });

      console.log("Teacher UID:", teacherUID);

      setMessage(
        `Teacher created successfully! UID: ${teacherUID}`
      );

      // Step 5: Sign Out Secondary Auth
      await signOut(secondaryAuth);

      setName("");
      setEmail("");
      setPassword("");

    } catch (err) {

      if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered.");
      } else if (err.code === "auth/invalid-email") {
        setError("Invalid email address.");
      } else if (err.code === "auth/weak-password") {
        setError("Password must be stronger.");
      } else {
        setError(err.message);
      }

      // Sign out secondary account if it was created
      if (secondaryAuth.currentUser) {
        await signOut(secondaryAuth);
      }

    } finally {

      setLoading(false);

    }
  };

  return (
    <div className="create-teacher-page">

      <div className="teacher-form-card">

        <div className="teacher-form-heading">
          <h1>Create Teacher Account</h1>
          <p>Add a new teacher to your LMS system.</p>
        </div>

        <form onSubmit={handleCreateTeacher} className="teacher-form">

          <div className="teacher-input-group">
            <label htmlFor="teacher-name">Teacher Name</label>

            <input
              id="teacher-name"
              type="text"
              placeholder="Enter teacher name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="teacher-input-group">
            <label htmlFor="teacher-email">Teacher Email</label>

            <input
              id="teacher-email"
              type="email"
              placeholder="Enter teacher email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="teacher-input-group">
            <label htmlFor="teacher-password">Password</label>

            <input
              id="teacher-password"
              type="password"
              placeholder="Enter teacher password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="teacher-submit-btn"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Teacher"}
          </button>

        </form>

        {message && (
          <p className="teacher-success">{message}</p>
        )}

        {error && (
          <p className="teacher-error">{error}</p>
        )}

      </div>

    </div>
  );
}

export default CreateTeacher;


