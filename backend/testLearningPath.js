
const {
  generateLearningPath,
} = require("./algorithms/learningPath");

// Sample React learning topics
const topics = [
  {
    id: "html",
    title: "HTML",
    prerequisites: [],
  },
  {
    id: "css",
    title: "CSS",
    prerequisites: ["html"],
  },
  {
    id: "javascript",
    title: "JavaScript",
    prerequisites: ["html"],
  },
  {
    id: "es6",
    title: "ES6 Concepts",
    prerequisites: ["javascript"],
  },
  {
    id: "react",
    title: "React Components",
    prerequisites: ["es6", "css"],
  },
  {
    id: "hooks",
    title: "React Hooks",
    prerequisites: ["react"],
  },
];

console.log("========== LEARNING PATH ==========");

const result = generateLearningPath(topics);

console.log(JSON.stringify(result, null, 2));

// Test cycle detection
console.log("\n========== CYCLE DETECTION ==========");

const cyclicTopics = [
  {
    id: "a",
    title: "Topic A",
    prerequisites: ["b"],
  },
  {
    id: "b",
    title: "Topic B",
    prerequisites: ["a"],
  },
];

const cycleResult = generateLearningPath(cyclicTopics);

console.log("Cycle detected:", cycleResult.hasCycle);
console.log("Unresolved topics:", cycleResult.unresolvedTopics);
