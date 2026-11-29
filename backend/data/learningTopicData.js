
const learningTopicData = [
  {
    title: "HTML Basics",
    category: "Web Development",
    description: "Learn HTML elements, tags, forms and page structure.",
    prerequisites: [],
    estimatedHours: 3,
    resources: [
      {
        title: "HTML Introduction - MDN",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content",
        type: "Documentation",
      },
      {
        title: "HTML Tutorial - W3Schools",
        url: "https://www.w3schools.com/html/",
        type: "Article",
      },
      {
        title: "HTML Practice - W3Schools",
        url: "https://www.w3schools.com/html/html_exercises.asp",
        type: "Other",
      },
    ],
  },
  {
    title: "CSS Basics",
    category: "Web Development",
    description: "Learn selectors, styling, layouts and responsive design.",
    prerequisites: ["HTML Basics"],
    estimatedHours: 5,
    resources: [
      {
        title: "CSS Fundamentals - MDN",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics",
        type: "Documentation",
      },
      {
        title: "CSS Tutorial - W3Schools",
        url: "https://www.w3schools.com/css/",
        type: "Article",
      },
      {
        title: "CSS Flexbox Guide",
        url: "https://css-tricks.com/snippets/css/a-guide-to-flexbox/",
        type: "Article",
      },
    ],
  },
  {
    title: "JavaScript Fundamentals",
    category: "Web Development",
    description: "Learn variables, functions, arrays, objects and DOM.",
    prerequisites: ["HTML Basics"],
    estimatedHours: 8,
    resources: [
      {
        title: "JavaScript Guide - MDN",
        url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
        type: "Documentation",
      },
      {
        title: "JavaScript.info - Modern JavaScript Tutorial",
        url: "https://javascript.info/",
        type: "Article",
      },
      {
        title: "JavaScript Exercises",
        url: "https://www.w3schools.com/js/js_exercises.asp",
        type: "Other",
      },
    ],
  },
  {
    title: "ES6 Concepts",
    category: "Web Development",
    description: "Learn let, const, arrow functions, destructuring and modules.",
    prerequisites: ["JavaScript Fundamentals"],
    estimatedHours: 4,
    resources: [
      {
        title: "JavaScript Modules - MDN",
        url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules",
        type: "Documentation",
      },
      {
        title: "JavaScript Functions - MDN",
        url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions",
        type: "Documentation",
      },
      {
        title: "JavaScript.info - Modern JavaScript",
        url: "https://javascript.info/",
        type: "Article",
      },
    ],
  },
  {
    title: "React Components and JSX",
    category: "Web Development",
    description: "Understand components, JSX and component composition.",
    prerequisites: ["ES6 Concepts", "CSS Basics"],
    estimatedHours: 5,
    resources: [
      {
        title: "Your First Component - React",
        url: "https://react.dev/learn/your-first-component",
        type: "Documentation",
      },
      {
        title: "Writing Markup with JSX",
        url: "https://react.dev/learn/writing-markup-with-jsx",
        type: "Documentation",
      },
      {
        title: "Thinking in React",
        url: "https://react.dev/learn/thinking-in-react",
        type: "Article",
      },
    ],
  },
  {
    title: "React Props and State",
    category: "Web Development",
    description: "Learn props, state and event handling in React.",
    prerequisites: ["React Components and JSX"],
    estimatedHours: 4,
    resources: [
      {
        title: "Passing Props to a Component",
        url: "https://react.dev/learn/passing-props-to-a-component",
        type: "Documentation",
      },
      {
        title: "State: A Component's Memory",
        url: "https://react.dev/learn/state-a-components-memory",
        type: "Documentation",
      },
      {
        title: "Responding to Events",
        url: "https://react.dev/learn/responding-to-events",
        type: "Article",
      },
    ],
  },
  {
    title: "React Hooks",
    category: "Web Development",
    description: "Learn useState, useEffect and other React hooks.",
    prerequisites: ["React Props and State"],
    estimatedHours: 5,
    resources: [
      {
        title: "Built-in React Hooks",
        url: "https://react.dev/reference/react/hooks",
        type: "Documentation",
      },
      {
        title: "useState Reference",
        url: "https://react.dev/reference/react/useState",
        type: "Documentation",
      },
      {
        title: "useEffect Reference",
        url: "https://react.dev/reference/react/useEffect",
        type: "Documentation",
      },
    ],
  },
  {
    title: "React Router",
    category: "Web Development",
    description: "Learn navigation and routing in React applications.",
    prerequisites: ["React Hooks"],
    estimatedHours: 3,
    resources: [
      {
        title: "React Router Documentation",
        url: "https://reactrouter.com/start/library/installation",
        type: "Documentation",
      },
      {
        title: "React Router Tutorial",
        url: "https://reactrouter.com/start/library/routing",
        type: "Article",
      },
    ],
  },
  {
    title: "API Integration",
    category: "Web Development",
    description: "Connect React applications with backend APIs.",
    prerequisites: ["React Hooks"],
    estimatedHours: 4,
    resources: [
      {
        title: "Using Fetch - MDN",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch",
        type: "Documentation",
      },
      {
        title: "Synchronizing with Effects - React",
        url: "https://react.dev/learn/synchronizing-with-effects",
        type: "Documentation",
      },
      {
        title: "Axios Documentation",
        url: "https://axios-http.com/docs/intro",
        type: "Documentation",
      },
    ],
  },
  {
    title: "Build a React Project",
    category: "Web Development",
    description: "Apply React concepts to build a complete application.",
    prerequisites: ["React Router", "API Integration"],
    estimatedHours: 8,
    resources: [
      {
        title: "React Quick Start",
        url: "https://react.dev/learn",
        type: "Documentation",
      },
      {
        title: "React Project Tutorial",
        url: "https://react.dev/learn/tutorial-tic-tac-toe",
        type: "Article",
      },
    ],
  },
];

module.exports = learningTopicData;
