
import { useLocation, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  UserRound,
  Code,
  Target,
  GraduationCap,
  Users,
  Network,
  MessageCircle,
  Route,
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
  { name: "My Profile", icon: UserRound },
  { name: "My Skills", icon: Code, path: "/my-skills" },
  { name: "Learning Goals", icon: Target, path: "/learning-goals" },
  { name: "Find Mentors", icon: Users, path: "/find-mentors" },
{ name: "Skill Matching", icon: Network, path: "/skill-matching" }, 
 { name: "Connections", icon: Users, path: "/connections" },
  { name: "Messages", icon: MessageCircle, path: "/messages" },
  { name: "Learning Paths",  icon: BookOpen, path: "/learning-paths",},
  { name: "Learning Paths", icon: Route },
  { name: "My Progress", icon: TrendingUp },
  { name: "Learning Sessions", icon: CalendarDays },
  { name: "Notifications", icon: Bell },
  { name: "Settings", icon: Settings },
];

function StudentSidebar({ collapsed, setCollapsed }) {
  const navigate = useNavigate();
  const location = useLocation();

  const activeItem =
  location.pathname === "/my-skills"
    ? "My Skills"
    : location.pathname === "/learning-goals"
    ? "Learning Goals"
    : location.pathname === "/find-mentors"
    ? "Find Mentors"
    : location.pathname === "/skill-matching"
    ? "Skill Matching"
    : location.pathname === "/connections"
    ? "Connections"
    : location.pathname === "/messages"
    ? "Messages"
    : "Dashboard";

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
                if (item.path) {
                  navigate(item.path);
                }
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
