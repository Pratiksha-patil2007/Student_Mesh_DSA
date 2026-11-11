
 
import {
  LayoutDashboard,
  Users,
  Code,
  Network,
  Flag,
  Activity,
  Bell,
  Settings,
  LogOut,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Manage Students", icon: Users },
  { name: "Manage Skills", icon: Code },
  { name: "Manage Connections", icon: Network },
  { name: "Reports & Complaints", icon: Flag },
  { name: "Activity Monitoring", icon: Activity },
  { name: "Notifications", icon: Bell },
  { name: "Settings", icon: Settings },
];

function AdminSidebar({ collapsed, setCollapsed }) {
  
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

          return (
            <button
              key={item.name}
              title={collapsed ? item.name : ""}
              className={`admin-menu-item ${
                item.name === "Dashboard" ? "active" : ""
              }`}
            >
              <Icon size={19} />
              {!collapsed && <span>{item.name}</span>}
            </button>
          );
        })}
      </nav>

      <button
        className="admin-logout"
        title={collapsed ? "Logout" : ""}
      >
        <LogOut size={19} />
        {!collapsed && <span>Logout</span>}
      </button>
    </aside>
  );
}

export default AdminSidebar;
