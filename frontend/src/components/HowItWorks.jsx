import React from "react";

const steps = [
  {
    number: "01",
    title: "Create Your Profile",
    description: "Add your skills, interests and learning goals."
  },
  {
    number: "02",
    title: "Discover Matches",
    description: "Find students who match your learning requirements."
  },
  {
    number: "03",
    title: "Connect & Learn",
    description: "Send connection requests and start sharing knowledge."
  },
  {
    number: "04",
    title: "Track Your Growth",
    description: "Follow your learning progress and achieve your goals."
  }
];

function HowItWorks() {
  return (
    <section className="section how-section" id="how-it-works">
      <div className="section-heading">
        <span className="eyebrow">YOUR LEARNING JOURNEY</span>
        <h2>How StudentMesh works</h2>
        <p>Start your peer-learning journey in four simple steps.</p>
      </div>

      <div className="steps-grid">
        {steps.map((step) => (
          <div className="step-card" key={step.number}>
            <span className="step-number">{step.number}</span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default HowItWorks;