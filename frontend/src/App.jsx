
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Public Pages
import LandingPage from "./pages/LandingPage";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";

// Dashboard Pages
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";

// Student Pages
import MySkills from "./pages/MySkills";
import LearningGoals from "./pages/LearningGoals";
import FindMentors from "./pages/FindMentors";
import SkillMatching from "./pages/SkillMatching";
import Connections from "./pages/Connections";
import Messages from "./pages/Messages";
import MyProgress from "./pages/MyProgress";
import LearningPaths from "./pages/LearningPaths";
import TopicDetails from "./pages/TopicDetails";
import LearningSessions from "./pages/LearningSessions";
import MyProfile from "./pages/MyProfile";
import StudentNotifications from "./pages/StudentNotifications";
import StudentSettings from "./pages/StudentSettings";

// Admin Pages
import ManageStudents from "./pages/ManageStudents";
import ManageSkills from "./pages/ManageSkills";
import ManageConnections from "./pages/ManageConnections";
import ActivityMonitoring from "./pages/ActivityMonitoring";
import AdminNotifications from "./pages/AdminNotifications";
import AdminSettings from "./pages/AdminSettings";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Pages */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Signup />} />

        {/* Student Dashboard */}
        <Route
          path="/student-dashboard"
          element={<StudentDashboard />}
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin/dashboard"
          element={<AdminDashboard />}
        />

        {/* Old Admin Dashboard URL - Compatibility */}
        <Route
          path="/admin-dashboard"
          element={<Navigate to="/admin/dashboard" replace />}
        />

        {/* Student Modules */}
        <Route path="/my-profile" element={<MyProfile />} />
        <Route path="/my-skills" element={<MySkills />} />
        <Route path="/learning-goals" element={<LearningGoals />} />
        <Route path="/find-mentors" element={<FindMentors />} />
        <Route path="/skill-matching" element={<SkillMatching />} />
        <Route path="/connections" element={<Connections />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/my-progress" element={<MyProgress />} />
        <Route path="/learning-paths" element={<LearningPaths />} />

        <Route
          path="/learning-paths/:pathId"
          element={<TopicDetails />}
        />

        <Route
          path="/learning-paths/:pathId/topics/:topicId"
          element={<TopicDetails />}
        />

        <Route
          path="/learning-sessions"
          element={<LearningSessions />}
        />

        <Route
          path="/student/notifications"
          element={<StudentNotifications />}
        />

        <Route
          path="/student/settings"
          element={<StudentSettings />}
        />

        {/* Admin Modules */}
        <Route
          path="/admin/students"
          element={<ManageStudents />}
        />

        <Route
          path="/admin/skills"
          element={<ManageSkills />}
        />

        <Route
          path="/admin/connections"
          element={<ManageConnections />}
        />

        <Route
          path="/admin/activity"
          element={<ActivityMonitoring />}
        />

        <Route
          path="/admin/notifications"
          element={<AdminNotifications />}
        />

        <Route
          path="/admin/settings"
          element={<AdminSettings />}
        />

        {/* Unknown Routes */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
