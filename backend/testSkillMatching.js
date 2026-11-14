
const {
  calculateSkillMatch,
} = require("./algorithms/skillMatching");

// Student A
const studentA = {
  skills: [
    {
      skillName: "Java",
      category: "Programming",
      proficiency: "Advanced",
    },
    {
      skillName: "SQL",
      category: "Database",
      proficiency: "Intermediate",
    },
  ],

  learningGoals: [
    { title: "Learn React" },
    { title: "Learn Node.js" },
    { title: "Learn Python" },
  ],
};

// Student B
const studentB = {
  skills: [
    {
      skillName: "React",
      category: "Web Development",
      proficiency: "Advanced",
    },
    {
      skillName: "Node.js",
      category: "Web Development",
      proficiency: "Intermediate",
    },
  ],

  learningGoals: [
    { title: "Learn Java" },
    { title: "Learn SQL" },
  ],
};

const result = calculateSkillMatch(studentA, studentB);

console.log("Skill Matching Result:");
console.log(JSON.stringify(result, null, 2));
