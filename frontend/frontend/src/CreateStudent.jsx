/*import { useState } from "react";

import { db, secondaryAuth } from "./firebase";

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



function CreateStudent() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreateStudent = async (e) => {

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

      const userCredential =
        await createUserWithEmailAndPassword(
          secondaryAuth,
          email.trim(),
          password
        );

      await updateProfile(userCredential.user, {
        displayName: name.trim()
      });

      const studentUID = userCredential.user.uid;

// Save student information in Firestore
await setDoc(doc(db, "users", studentUID), {
  name: name.trim(),
  email: email.trim(),
  role: "student",
  createdAt: serverTimestamp()
});

      setMessage(
        `Student created successfully! UID: ${studentUID}`
      );

      console.log("Student UID:", studentUID);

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

    } finally {
      setLoading(false);
    }
  };

  return (
    <div>

      <h1>Create Student Account</h1>

      <form onSubmit={handleCreateStudent}>

        <label>Student Name</label>
        <input
          type="text"
          placeholder="Enter student name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <br /><br />

        <label>Student Email</label>
        <input
          type="email"
          placeholder="Enter student email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <br /><br />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter student password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <br /><br />

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create Student"}
        </button>

      </form>

      {message && <p>{message}</p>}
      {error && <p>{error}</p>}

    </div>
  );
}

export default CreateStudent;
*/









import { useState } from "react";

import { db, secondaryAuth } from "./firebase";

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

import "./CreateStudent.css";

function CreateStudent() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreateStudent = async (e) => {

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

      const userCredential =
        await createUserWithEmailAndPassword(
          secondaryAuth,
          email.trim(),
          password
        );

      await updateProfile(userCredential.user, {
        displayName: name.trim()
      });

      const studentUID = userCredential.user.uid;

      // Save student information in Firestore
      await setDoc(doc(db, "users", studentUID), {
        name: name.trim(),
        email: email.trim(),
        role: "student",
        createdAt: serverTimestamp()
      });

      setMessage(
        `Student created successfully! UID: ${studentUID}`
      );

      console.log("Student UID:", studentUID);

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

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-student-page">

      <div className="student-form-card">

        <div className="student-form-heading">
          <h1>Create Student Account</h1>
          <p>
            Add a new student to your NexoraLMS academic system.
          </p>
        </div>

        <form
          className="student-form"
          onSubmit={handleCreateStudent}
        >

          <div className="student-input-group">
            <label htmlFor="student-name">
              Student Name
            </label>

            <input
              id="student-name"
              type="text"
              placeholder="Enter student name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="student-input-group">
            <label htmlFor="student-email">
              Student Email
            </label>

            <input
              id="student-email"
              type="email"
              placeholder="Enter student email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="student-input-group">
            <label htmlFor="student-password">
              Password
            </label>

            <input
              id="student-password"
              type="password"
              placeholder="Enter student password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            className="student-submit-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Student"}
          </button>

        </form>

        {message && (
          <div className="student-success">
            <strong>Success!</strong>
            <p>{message}</p>
          </div>
        )}

        {error && (
          <div className="student-error">
            <strong>Error!</strong>
            <p>{error}</p>
          </div>
        )}

      </div>

    </div>
  );
}

export default CreateStudent;
