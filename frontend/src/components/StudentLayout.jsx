
import { useState } from "react";
import StudentSidebar from "./StudentSidebar";
import StudentTopbar from "./StudentTopbar";

function StudentLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="student-dashboard-layout">
      <StudentSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <div className="student-main-area">
        <StudentTopbar />

        <main className="student-page-content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default StudentLayout;
