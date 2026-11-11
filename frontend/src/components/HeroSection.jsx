import React from "react";

function HeroSection() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <span className="eyebrow">LEARN TOGETHER. GROW TOGETHER.</span>

        <h1>
          Your Skills.
          <br />
          Your Community.
          <br />
          <span className="highlight">Your Growth.</span>
        </h1>

        <p>
          Connect with students, exchange technical skills, find peer
          mentors and build your learning journey together.
        </p>

        <div className="hero-buttons">
          <a href="/register" className="primary-button">
            Join StudentMesh →
          </a>
          <a href="#about" className="secondary-button">
            Explore Platform
          </a>
        </div>

        <div className="hero-note">
          <span>✦</span> Learn • Teach • Grow Together
        </div>
      </div>

      <div className="hero-visual">
        <div className="visual-card visual-card-top">
          <span className="visual-icon">💻</span>
          <div>
            <strong>Share Skills</strong>
            <small>Knowledge exchange</small>
          </div>
        </div>

        <div className="network-circle">
          <div className="network-center">SM</div>
          <div className="network-node node-one">JS</div>
          <div className="network-node node-two">C</div>
          <div className="network-node node-three">DB</div>
          <div className="network-node node-four">DSA</div>
          <div className="network-line line-one"></div>
          <div className="network-line line-two"></div>
          <div className="network-line line-three"></div>
          <div className="network-line line-four"></div>
        </div>

        <div className="visual-card visual-card-bottom">
          <span className="visual-icon">🎯</span>
          <div>
            <strong>Find Your Mentor</strong>
            <small>Learn from other students</small>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;