/*
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "./firebase";

import ForgotPassword from "./ForgotPassword";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isReset, setReset] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      // Navbar detects the Firebase login automatically
      navigate("/", { replace: true });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  function Reset() {
    setReset((prev) => !prev);
  }

  return (
    <div>
      <h1>Welcome Back!</h1>
      <p>Login to continue your learning journey.</p>

      <form onSubmit={handleLogin}>
        <label>Email Address</label>

        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>

        <input
          type={showPassword ? "text" : "password"}
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <label>
          <input
            type="checkbox"
            checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)}
          />
          Show Password
        </label>

        {error && <p>{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p>Secure Authentication Powered by Firebase</p>

      {isReset ? (
        <div>
          <ForgotPassword />

          <button type="button" onClick={Reset}>
            Back
          </button>
        </div>
      ) : (
        <button type="button" onClick={Reset}>
          Reset Password
        </button>
      )}
    </div>
  );
}

export default Login;
*/









import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "./firebase";

import ForgotPassword from "./ForgotPassword";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isReset, setReset] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      navigate("/", { replace: true });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  function Reset() {
    setReset((prev) => !prev);
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-logo">
          <span className="login-logo-icon">N</span>
          <span className="login-brand">NexoraLMS</span>
        </div>

        {isReset ? (
          <div className="login-reset-section">
            <h1 className="login-heading">Reset Password</h1>
            <p className="login-description">
              Recover your account and continue your learning journey.
            </p>

            <ForgotPassword />

            <button
              type="button"
              className="login-back-btn"
              onClick={Reset}
            >
              Back to Login
            </button>
          </div>
        ) : (
          <>
            <h1 className="login-heading">Welcome Back!</h1>

            <p className="login-description">
              Login to continue your learning journey.
            </p>

            <form onSubmit={handleLogin} className="login-form">

              <div className="login-input-group">
                <label>Email Address</label>

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="login-input-group">
                <label>Password</label>

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <label className="login-show-password">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                />
                Show Password
              </label>

              {error && (
                <p className="login-error">{error}</p>
              )}

              <button
                type="submit"
                className="login-submit-btn"
                disabled={loading}
              >
                {loading ? "Logging in..." : "Login"}
              </button>
            </form>

            <p className="login-security-text">
              Secure Authentication Powered by Firebase
            </p>

            <button
              type="button"
              className="login-reset-btn"
              onClick={Reset}
            >
              Forgot Password?
            </button>
          </>
        )}

      </div>
    </div>
  );
}

export default Login;
