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
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Signup />} />
        <Route path="/student-dashboard" element={<StudentDashboard />} />  
        <Route path="/admin-dashboard" element={<AdminDashboard />} />  
        <Route path="/my-skills" element={<MySkills />} />
        <Route path="/learning-goals" element={<LearningGoals />} />
        <Route path="/find-mentors" element={<FindMentors />} />  
        <Route path="/skill-matching" element={<SkillMatching />} />
        <Route path="/connections" element={<Connections />} />
        <Route path="/messages" element={<Messages />} /> 
      </Routes>

    </BrowserRouter>
  );
}

export default App;