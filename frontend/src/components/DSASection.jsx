import React from "react";

const concepts = [
  ["Graph", "Represents connections between students and skills."],
  ["BFS", "Explores nearby student connections."],
  ["DFS", "Explores skill relationships and learning routes."],
  ["Trie", "Provides skill-name autocomplete."],
  ["Hashing", "Supports efficient student and skill retrieval."],
  ["Priority Queue", "Ranks the most suitable peer mentors."],
  ["Topological Sorting", "Arranges skills according to prerequisites."]
];

function DSASection() {
  return (
    <section className="section dsa-section" id="dsa">
      <div className="section-heading">
        <span className="eyebrow">POWERED BY DATA STRUCTURES</span>
        <h2>DSA meets real-world learning</h2>
        <p>
          StudentMesh applies Data Structures and Algorithms to
          make student discovery and skill matching smarter.
        </p>
      </div>

      <div className="dsa-grid">
        {concepts.map(([title, description]) => (
          <div className="dsa-card" key={title}>
            <span className="dsa-dot"></span>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default DSASection;