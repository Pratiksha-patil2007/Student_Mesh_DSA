
import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";

import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";

import MySkills from "./pages/MySkills";
import LearningGoals from "./pages/LearningGoals";
import FindMentors from "./pages/FindMentors";
import SkillMatching from "./pages/SkillMatching";
import Connections from "./pages/Connections";
import Messages from "./pages/Messages";

import LearningPaths from "./pages/LearningPaths";
import TopicDetails from "./pages/TopicDetails";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Signup />} />

        {/* Dashboard Pages */}
        <Route
          path="/student-dashboard"
          element={<StudentDashboard />}
        />

        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

        {/* Student Modules */}
        <Route path="/my-skills" element={<MySkills />} />

        <Route
          path="/learning-goals"
          element={<LearningGoals />}
        />

        <Route
          path="/find-mentors"
          element={<FindMentors />}
        />

        <Route
          path="/skill-matching"
          element={<SkillMatching />}
        />

        <Route
          path="/connections"
          element={<Connections />}
        />

        <Route path="/messages" element={<Messages />} />

        {/* Learning Paths */}
        <Route
          path="/learning-paths"
          element={<LearningPaths />}
        />

        {/* Complete Learning Path Details */}
        <Route
          path="/learning-paths/:pathId"
          element={<TopicDetails />}
        />

        {/* Individual Topic Details */}
        <Route
          path="/learning-paths/:pathId/topics/:topicId"
          element={<TopicDetails />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
