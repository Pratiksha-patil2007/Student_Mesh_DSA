import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import MySkills from "./pages/MySkills";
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
      </Routes>
    </BrowserRouter>
  );
}

export default App;