import React from "react";

function Navbar() {
  return (
    <nav className="navbar">
      <a href="#home" className="brand">
        <span className="brand-icon">S</span>
        <span>Student<span className="brand-highlight">Mesh</span></span>
      </a>

      <div className="nav-links">
        <a href="#home">Home</a>
        <a href="#about">About</a>
        <a href="#features">Features</a>
        <a href="#how-it-works">How It Works</a>
        <a href="#dsa">DSA</a>
      </div>

      <div className="nav-actions">
        <a href="/login" className="login-link">Login</a>
        <a href="/register" className="nav-button">Get Started</a>
      </div>
    </nav>
  );
}

export default Navbar;