
import { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "./firebase";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleResetPassword = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Please enter your registered email.");
      return;
    }

    try {
      setLoading(true);

      await sendPasswordResetEmail(auth, email.trim());

      setMessage(
        "Password reset email sent! Please check your inbox."
      );

      setEmail("");

    } catch (err) {
      if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many requests. Please try again later.");
      } else {
        setError("Unable to send reset email. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-reset-section">

      <h1 className="login-heading">
        Forgot Password?
      </h1>

      <p className="login-description">
        Enter your registered email address.
        We will send you a link to reset your password.
      </p>

      <form
        className="login-form"
        onSubmit={handleResetPassword}
      >

        <div className="login-input-group">
          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {error && (
          <p className="login-error">
            {error}
          </p>
        )}

        {message && (
          <p className="login-success">
            {message}
          </p>
        )}

        <button
          type="submit"
          className="login-submit-btn"
          disabled={loading}
        >
          {loading ? "Sending Email..." : "Send Reset Link"}
        </button>

      </form>

      <p className="login-security-text">
        Secure Authentication Powered by Firebase
      </p>

    </div>
  );
}

export default ForgotPassword;
