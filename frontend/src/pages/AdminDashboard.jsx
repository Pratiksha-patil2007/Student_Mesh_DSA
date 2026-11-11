
import {
  Users,
  UserCheck,
  UserX,
  Network,
  Activity,
  Flag,
} from "lucide-react";

import AdminLayout from "../components/AdminLayout";

function AdminDashboard() {
  const stats = [
    {
      title: "Total Students",
      value: "120",
      subtitle: "Registered students",
      icon: Users,
    },
    {
      title: "Active Students",
      value: "105",
      subtitle: "Currently active",
      icon: UserCheck,
    },
    {
      title: "Blocked Students",
      value: "15",
      subtitle: "Restricted accounts",
      icon: UserX,
    },
    {
      title: "Total Connections",
      value: "86",
      subtitle: "Student connections",
      icon: Network,
    },
    {
      title: "Platform Activities",
      value: "245",
      subtitle: "Recent activities",
      icon: Activity,
    },
    {
      title: "Pending Reports",
      value: "08",
      subtitle: "Require attention",
      icon: Flag,
    },
  ];

  return (
    <AdminLayout>
      <div className="admin-welcome">
        <h1>Welcome to StudentMesh Admin Panel!</h1>
        <p>Here's what's happening across your platform.</p>
      </div>

      <div className="admin-stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="admin-stat-card" key={item.title}>
              <div className="admin-stat-icon">
                <Icon size={22} />
              </div>

              <h3>{item.title}</h3>
              <h2>{item.value}</h2>
              <p>{item.subtitle}</p>
            </div>
          );
        })}
      </div>

      <div className="admin-dashboard-placeholder">
        <h2>Platform Overview</h2>
        <p>More management and monitoring features will appear here.</p>
      </div>
    </AdminLayout>
  );
}

export default AdminDashboard;
