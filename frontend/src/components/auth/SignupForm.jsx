
import { useState } from "react";
import { Link } from "react-router-dom";

function SignupForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    const form = e.currentTarget;

    const fullName = form.elements.fullName.value.trim();
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;
    const confirmPassword = form.elements.confirmPassword.value;

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      setMessageType("error");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    if (!form.elements.terms.checked) {
      setMessage("Please accept the Terms and Conditions.");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName,
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setMessage("Account created successfully! You can now log in.");
      setMessageType("success");

      form.reset();

    } catch (error) {
      setMessage(
        error.message === "Failed to fetch"
          ? "Cannot connect to server. Please try again."
          : error.message
      );
      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="auth-heading">
        <span className="auth-mobile-brand">StudentMesh</span>
        <span className="auth-eyebrow">CREATE YOUR ACCOUNT</span>
        <h2>Create an account</h2>
        <p>Join StudentMesh and start learning together.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="fullName">Full Name</label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            placeholder="Enter your full name"
            required
            autoComplete="name"
          />
        </div>

        <div className="form-group">
          <label htmlFor="signupEmail">Email Address</label>
          <input
            id="signupEmail"
            name="email"
            type="email"
            placeholder="you@example.com"
            required
            autoComplete="email"
          />
        </div>

        <div className="form-group">
          <label htmlFor="signupPassword">Password</label>
          <div className="password-wrapper">
            <input
              id="signupPassword"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              minLength="8"
              required
              autoComplete="new-password"
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <small>Use at least 8 characters.</small>
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm Password</label>
          <div className="password-wrapper">
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirm ? "text" : "password"}
              placeholder="Re-enter your password"
              required
              autoComplete="new-password"
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowConfirm(!showConfirm)}
            >
              {showConfirm ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <label className="terms-label">
          <input type="checkbox" name="terms" />
          <span>
            I agree to the <a href="#terms">Terms and Conditions</a>
          </span>
        </label>

        {message && (
          <p
            className="auth-message-status"
            role="status"
            style={{
              color: messageType === "success" ? "#15803d" : "#dc2626",
            }}
          >
            {message}
          </p>
        )}

        <button
          type="submit"
          className="auth-submit"
          disabled={loading}
        >
          {loading ? "Creating Account..." : "Create Account"}
          {!loading && <span>→</span>}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </>
  );
}

export default SignupForm;
