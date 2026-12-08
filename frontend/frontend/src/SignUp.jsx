/*import { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "./firebase";
import Login from './Login';

function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      console.log(userCredential.user.uid);
      await updateProfile(userCredential.user, {
        displayName: name.trim()
      });

      setMessage(
        `Account created successfully! Your Firebase UID is: ${userCredential.user.uid}`
      );

      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err.code === "auth/weak-password") {
        setError("Please choose a stronger password.");
      } else {
        setError(err.message || "Account could not be created.");
      }
    } finally {
      setLoading(false);
    }
  };

  const HandleLogin = () => {
    setShowLogin((prev) => !prev);
  };

  return (
    <main>
      <section>
        <div>N</div>

        <p>NEXORALMS</p>

        <h1>Create your account</h1>

        <p>
          Sign up to access your learning portal.
        </p>

        <form onSubmit={handleSignup}>
          <label htmlFor="name">Full name</label>
          <input
            id="name"
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />

          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            placeholder="student@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />

          <label htmlFor="confirmPassword">
            Confirm password
          </label>
          <input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            placeholder="Enter password again"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
          />

          <label htmlFor="confirmPassword">
            Confirm password
          </label>
          <input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            placeholder="Enter password again"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
          />

          <label>
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            Show password
          </label>

          {error && <p role="alert">{error}</p>}
          {message && <p role="status">{message}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p>
          Your account is securely managed by Firebase Authentication.
        </p>

        <p>
          {showLogin === true
            ? "Create new account"
            : "Already have an account login"}

          <button onClick={HandleLogin}>
            {showLogin === true ? "Sign up" : "Login"}
          </button>
        </p>

        {showLogin && <Login />}
      </section>
    </main>
  );
}

export default SignUp;
*/







import { useState } from "react";

import {
  createUserWithEmailAndPassword,
  updateProfile
} from "firebase/auth";

import { auth } from "./firebase";
import Login from "./Login";

import "./SignUp.css";

function SignUp() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  const handleSignup = async (e) => {

    e.preventDefault();

    setMessage("");
    setError("");

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {

      setLoading(true);

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      console.log(userCredential.user.uid);

      await updateProfile(userCredential.user, {
        displayName: name.trim()
      });

      setMessage(
        `Account created successfully! Your Firebase UID is: ${userCredential.user.uid}`
      );

      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

    } catch (err) {

      if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err.code === "auth/weak-password") {
        setError("Please choose a stronger password.");
      } else {
        setError(err.message || "Account could not be created.");
      }

    } finally {

      setLoading(false);

    }
  };

  const HandleLogin = () => {
    setShowLogin((prev) => !prev);
  };

  return (

    <main className="signup-page">

      <section className="signup-card">

        <div className="signup-logo">
          N
        </div>

        <p className="signup-brand">
          NEXORALMS
        </p>

        <div className="signup-heading">
          <h1>
            Create your account
          </h1>

          <p>
            Sign up to access your learning portal.
          </p>
        </div>

        <form
          className="signup-form"
          onSubmit={handleSignup}
        >

          <div className="signup-input-group">
            <label htmlFor="name">
              Full name
            </label>

            <input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
            />
          </div>

          <div className="signup-input-group">
            <label htmlFor="email">
              Email address
            </label>

            <input
              id="email"
              type="email"
              placeholder="student@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <div className="signup-input-group">
            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>

          <div className="signup-input-group">
            <label htmlFor="confirmPassword">
              Confirm password
            </label>

            <input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Enter password again"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>

          <label className="signup-show-password">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />

            <span>Show password</span>
          </label>

          {error && (
            <p className="signup-error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <p className="signup-success" role="status">
              {message}
            </p>
          )}

          <button
            className="signup-submit-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create account"}
          </button>

        </form>

        <p className="signup-security-text">
          Your account is securely managed by Firebase Authentication.
        </p>

        <div className="signup-login-toggle">

          <p>
            {showLogin
              ? "Create a new account?"
              : "Already have an account?"}
          </p>

          <button
            type="button"
            onClick={HandleLogin}
          >
            {showLogin ? "Sign Up" : "Login"}
          </button>

        </div>

        {showLogin && (
          <div className="signup-login-section">
            <Login />
          </div>
        )}

      </section>

    </main>

  );
}

export default SignUp;


