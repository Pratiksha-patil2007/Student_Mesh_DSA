import React from "react";

function CTASection() {
  return (
    <section className="cta-section">
      <span className="eyebrow">YOUR NEXT STEP STARTS HERE</span>
      <h2>Knowledge grows when it is shared.</h2>
      <p>
        Join a community where every student has something to teach
        and something new to learn.
      </p>
      <a href="/register" className="cta-button">
        Get Started Today →
      </a>
    </section>
  );
}

export default CTASection;