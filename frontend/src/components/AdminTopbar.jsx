
import { Search, Bell, UserCircle } from "lucide-react";

function AdminTopbar() {
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");

  return (
    <header className="admin-topbar">
      <div className="admin-topbar-title">
        <h2>Admin Dashboard</h2>
        <p>Manage and monitor StudentMesh</p>
      </div>

      <div className="admin-topbar-actions">
        <div className="admin-search">
          <Search size={18} />
          <input type="text" placeholder="Search..." />
        </div>

        <button className="admin-notification">
          <Bell size={20} />
          <span></span>
        </button>

        <div className="admin-profile">
          <UserCircle size={30} />
          <div>
            <strong>{user.fullName || "Administrator"}</strong>
            <small>Admin</small>
          </div>
        </div>
      </div>
    </header>
  );
}

export default AdminTopbar;
