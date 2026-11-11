import React from "react";

function Footer() {
  return (
    <footer className="footer">
      <div>
        <a href="#home" className="brand footer-brand">
          <span className="brand-icon">S</span>
          <span>Student<span className="brand-highlight">Mesh</span></span>
        </a>
        <p>Learn • Teach • Grow Together</p>
      </div>

      <div className="footer-links">
        <a href="#about">About</a>
        <a href="#features">Features</a>
        <a href="#how-it-works">How It Works</a>
        <a href="#dsa">DSA</a>
      </div>

      <div className="copyright">
        © {new Date().getFullYear()} StudentMesh. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;