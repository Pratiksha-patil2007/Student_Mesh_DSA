
import { useLocation, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  UserRound,
  Code,
  Target,
  Users,
  Network,
  MessageCircle,
  TrendingUp,
  CalendarDays,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  BookOpen,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/student-dashboard" },
{ name: "My Profile", icon: UserRound, path: "/my-profile" },
  { name: "My Skills", icon: Code, path: "/my-skills" },
  { name: "Learning Goals", icon: Target, path: "/learning-goals" },
  { name: "Find Mentors", icon: Users, path: "/find-mentors" },
  { name: "Skill Matching", icon: Network, path: "/skill-matching" },
  { name: "Connections", icon: Users, path: "/connections" },
  { name: "Messages", icon: MessageCircle, path: "/messages" },
  { name: "Learning Paths", icon: BookOpen, path: "/learning-paths" },
 { name: "My Progress", icon: TrendingUp, path: "/my-progress" },
{ name: "Learning Sessions", icon: CalendarDays, path: "/learning-sessions" },  
{ name: "Notifications", icon: Bell, path: "/student/notifications" },
{ name: "Settings", icon: Settings, path: "/student/settings" },
];

function StudentSidebar({ collapsed, setCollapsed }) {
  const navigate = useNavigate();
  const location = useLocation();

  const getActiveItem = () => {
    const path = location.pathname;

    if (path.startsWith("/learning-paths")) return "Learning Paths";
    if (path === "/my-skills") return "My Skills";
    if (path === "/learning-goals") return "Learning Goals";
    if (path === "/find-mentors") return "Find Mentors";
    if (path === "/skill-matching") return "Skill Matching";
    if (path === "/connections") return "Connections";
    if (path === "/messages") return "Messages";
    if (path === "/student-dashboard") return "Dashboard";
    if (path === "/my-progress") return "My Progress";
    if (path === "/learning-sessions") return "Learning Sessions";
    if (path === "/my-profile") return "My Profile";
    if (path === "/student/notifications") return "Notifications";
    
    return "";
  };

  const activeItem = getActiveItem();

  return (
    <aside className={`student-sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <BookOpen size={23} />
        </div>

        {!collapsed && (
          <span className="sidebar-logo-text">StudentMesh</span>
        )}
      </div>

      <button
        className="sidebar-toggle"
        onClick={() => setCollapsed(!collapsed)}
        title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
      >
        {collapsed ? (
          <ChevronRight size={18} />
        ) : (
          <ChevronLeft size={18} />
        )}
      </button>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`sidebar-menu-item ${
                activeItem === item.name ? "active" : ""
              }`}
              title={collapsed ? item.name : ""}
              onClick={() => {
                if (item.path) navigate(item.path);
              }}
            >
              <Icon size={19} />
              {!collapsed && <span>{item.name}</span>}
            </button>
          );
        })}
      </nav>

      <button className="sidebar-logout">
        <LogOut size={19} />
        {!collapsed && <span>Logout</span>}
      </button>
    </aside>
  );
}

export default StudentSidebar;
