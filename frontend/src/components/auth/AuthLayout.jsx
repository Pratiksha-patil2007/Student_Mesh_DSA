
import { Link } from "react-router-dom";

function AuthLayout({ children, isSignup }) {
  return (
    <div className="auth-page">
      <div className="auth-left">
        <Link to="/" className="auth-brand">
          <span className="auth-brand-icon">S</span>
          <span>Student<span>Mesh</span></span>
        </Link>

        <div className="auth-message">
          <span className="auth-eyebrow">LEARN • TEACH • GROW</span>

          <h1>
            {isSignup
              ? "Your learning journey starts here."
              : "Welcome back to your learning space."}
          </h1>

          <p>
            Connect with fellow students, exchange skills,
            discover mentors and achieve your learning goals together.
          </p>

          <div className="auth-illustration">
            <div className="auth-orbit orbit-one"></div>
            <div className="auth-orbit orbit-two"></div>
            <div className="auth-center">SM</div>

            <div className="auth-floating floating-one">DSA</div>
            <div className="auth-floating floating-two">JS</div>
            <div className="auth-floating floating-three">DB</div>
            <div className="auth-floating floating-four">C</div>
          </div>
        </div>

        <div className="auth-left-footer">
          © {new Date().getFullYear()} StudentMesh
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrapper">
          {children}
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
