import React from "react";

function AboutSection() {
  return (
    <section className="section about-section" id="about">
      <div className="section-heading">
        <span className="eyebrow">ABOUT STUDENTMESH</span>
        <h2>Learning becomes better when we learn together.</h2>
        <p>
          StudentMesh is a student-to-student learning platform where
          everyone can share what they know and learn what they want.
        </p>
      </div>

      <div className="about-highlight">
        <div className="about-symbol">↗</div>
        <div>
          <h3>One student can be both a learner and a mentor.</h3>
          <p>
            Know Java but want to learn React? Connect with someone
            who knows React and wants to learn Java.
          </p>
        </div>
      </div>
    </section>
  );
}

export default AboutSection;