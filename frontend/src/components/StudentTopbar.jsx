
import { Search, Bell, UserRound, ChevronDown } from "lucide-react";

function StudentTopbar() {
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");

  return (
    <header className="student-topbar">
      <div className="topbar-left">
        <div>
          <h2>Student Dashboard</h2>
          <p>Welcome back, {user.fullName || user.name || "Student"}!</p>
        </div>
      </div>

      <div className="topbar-right">
        <div className="topbar-search">
          <Search size={18} />
          <input type="text" placeholder="Search anything..." />
        </div>

        <button className="topbar-icon" title="Notifications">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="topbar-profile">
          <div className="profile-avatar">
            <UserRound size={20} />
          </div>
          <div className="profile-info">
            <strong>{user.fullName || user.name || "Student"}</strong>
            <span>Student</span>
          </div>
          <ChevronDown size={16} />
        </div>
      </div>
    </header>
  );
}

export default StudentTopbar;
