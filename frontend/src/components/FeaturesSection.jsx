import React from "react";

const features = [
  {
    icon: "🤝",
    title: "Smart Skill Matching",
    description:
      "Find students who have the skills you want to learn."
  },
  {
    icon: "👨‍🎓",
    title: "Peer Mentorship",
    description:
      "Connect with students who can guide you in your learning journey."
  },
  {
    icon: "🔄",
    title: "Skill Exchange",
    description:
      "Teach your strengths and learn something new in return."
  },
  {
    icon: "🗺️",
    title: "Personalized Learning Paths",
    description:
      "Discover skill prerequisites and follow an organized learning path."
  },
  {
    icon: "💬",
    title: "Communication",
    description:
      "Connect, chat and schedule peer-learning sessions."
  },
  {
    icon: "📈",
    title: "Progress Tracking",
    description:
      "Track your learning goals and celebrate your achievements."
  }
];

function FeaturesSection() {
  return (
    <section className="section features-section" id="features">
      <div className="section-heading">
        <span className="eyebrow">WHAT WE OFFER</span>
        <h2>Everything you need to grow</h2>
        <p>
          Discover tools that make peer learning simple, interactive
          and effective.
        </p>
      </div>

      <div className="features-grid">
        {features.map((feature, index) => (
          <div className="feature-card" key={index}>
            <div className="feature-icon">{feature.icon}</div>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default FeaturesSection;