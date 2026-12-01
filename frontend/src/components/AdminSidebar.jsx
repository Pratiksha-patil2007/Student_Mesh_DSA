
import {
  LayoutDashboard,
  Users,
  Code,
  Network,
  Activity,
  Bell,
  Settings,
  LogOut,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
  { name: "Manage Students", icon: Users, path: "/admin/students" },
  { name: "Manage Skills", icon: Code, path: "/admin/skills" },
  { name: "Manage Connections", icon: Network, path: "/admin/connections" },
  { name: "Activity Monitoring", icon: Activity, path: "/admin/activity" },
  { name: "Notifications", icon: Bell, path: "/admin/notifications" },
  { name: "Settings", icon: Settings, path: "/admin/settings" },
];

function AdminSidebar({ collapsed, setCollapsed }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <aside className={`admin-sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="admin-sidebar-logo">
        <ShieldCheck size={25} />
        {!collapsed && <span>StudentMesh</span>}
      </div>

      <button
        type="button"
        className="admin-sidebar-toggle"
        onClick={() => setCollapsed(!collapsed)}
        title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
      >
        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
      </button>

      {!collapsed && (
        <p className="admin-sidebar-label">ADMIN PANEL</p>
      )}

      <nav className="admin-sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <button
              key={item.path}
              type="button"
              title={collapsed ? item.name : ""}
              className={`admin-menu-item ${isActive ? "active" : ""}`}
              onClick={() => navigate(item.path)}
            >
              <Icon size={19} />
              {!collapsed && <span>{item.name}</span>}
            </button>
          );
        })}
      </nav>

      <button
        type="button"
        className="admin-logout"
        title={collapsed ? "Logout" : ""}
        onClick={handleLogout}
      >
        <LogOut size={19} />
        {!collapsed && <span>Logout</span>}
      </button>
    </aside>
  );
}

export default AdminSidebar;
