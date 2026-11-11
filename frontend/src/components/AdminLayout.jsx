
import { useState } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";

function AdminLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`admin-dashboard-layout ${collapsed ? "sidebar-collapsed" : ""}`}>
      <AdminSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <div className="admin-main-area">
        <AdminTopbar />
        <main className="admin-page-content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
