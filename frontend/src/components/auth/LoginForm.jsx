
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    const form = e.currentTarget;
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      if (!data.token || !data.user) {
        throw new Error("Invalid login response from server.");
      }

      const role = String(data.user.role || "")
        .trim()
        .toLowerCase();

      // Save authentication details
      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem("user", JSON.stringify(data.user));

      setMessage("Login successful!");
      setMessageType("success");

      // Role-based dashboard redirection
      if (role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else if (role === "student") {
        navigate("/student-dashboard", { replace: true });
      } else {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
        throw new Error("Invalid user role. Please contact support.");
      }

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
        <span className="auth-eyebrow">WELCOME BACK</span>
        <h2>Log in to your account</h2>
        <p>Continue your learning journey with StudentMesh.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="loginEmail">Email Address</label>
          <input
            id="loginEmail"
            name="email"
            type="email"
            placeholder="you@example.com"
            required
            autoComplete="email"
          />
        </div>

        <div className="form-group">
          <div className="password-label-row">
            <label htmlFor="loginPassword">Password</label>
            <a href="#forgot-password">Forgot password?</a>
          </div>

          <div className="password-wrapper">
            <input
              id="loginPassword"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <label className="terms-label remember-label">
          <input type="checkbox" name="rememberMe" />
          <span>Remember me</span>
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
          {loading ? "Logging In..." : "Log In"}
          {!loading && <span>→</span>}
        </button>
      </form>

      <p className="auth-switch">
        Don't have an account? <Link to="/register">Sign up</Link>
      </p>
    </>
  );
}

export default LoginForm;
