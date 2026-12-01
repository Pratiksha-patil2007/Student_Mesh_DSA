
import { useEffect, useState } from "react";
import {
  Bell,
  Code,
  Target,
  Users,
  CheckCheck,
  RefreshCw,
  Clock,
} from "lucide-react";
import StudentLayout from "../components/StudentLayout";

function StudentNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const fetchNotifications = async () => {
    try {
      setLoading(true);

      const token = sessionStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/student/notifications",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch notifications");

      const data = await response.json();

      setNotifications((previous) =>
        (data.activities || []).map((item) => {
          const oldItem = previous.find((old) => old.id === item.id);

          return {
            ...item,
            read: oldItem ? oldItem.read : false,
          };
        })
      );
    } catch (error) {
      console.error("Student notifications error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true }))
    );
  };

  const getIcon = (type) => {
    if (type === "skill") return Code;
    if (type === "learning_goal" || type === "goal_updated") return Target;
    if (type.includes("connection")) return Users;
    return Bell;
  };

  const unreadCount = notifications.filter((item) => !item.read).length;

  const filteredNotifications = notifications.filter((item) => {
    if (filter === "unread") return !item.read;
    if (filter === "read") return item.read;
    return true;
  });

  return (
    <StudentLayout>
      <div className="admin-notifications">
        <div className="notifications-header">
          <div>
            <span className="notifications-eyebrow">STUDENT PANEL</span>
            <h1>Notifications</h1>
            <p>Stay updated with your learning and connections.</p>
          </div>

          <button
            onClick={fetchNotifications}
            className="notification-refresh"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        <div className="notification-stats">
          <div className="notification-stat">
            <Bell size={22} />
            <div>
              <h2>{notifications.length}</h2>
              <p>Total Notifications</p>
            </div>
          </div>

          <div className="notification-stat">
            <Clock size={22} />
            <div>
              <h2>{unreadCount}</h2>
              <p>Unread Notifications</p>
            </div>
          </div>
        </div>

        <div className="notifications-panel">
          <div className="notifications-panel-header">
            <div>
              <h2>Recent Notifications</h2>
              <p>Your latest activities</p>
            </div>

            <button
              className="mark-all-read"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck size={17} />
              Mark all as read
            </button>
          </div>

          <div className="notification-filters">
            {["all", "unread", "read"].map((item) => (
              <button
                key={item}
                className={filter === item ? "active" : ""}
                onClick={() => setFilter(item)}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="notification-empty">
              Loading notifications...
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="notification-empty">
              <Bell size={35} />
              <h3>No notifications found</h3>
              <p>Your latest activities will appear here.</p>
            </div>
          ) : (
            <div className="notification-list">
              {filteredNotifications.map((item) => {
                const Icon = getIcon(item.type);

                return (
                  <div
                    key={item.id}
                    className={`notification-item ${
                      !item.read ? "unread" : ""
                    }`}
                    onClick={() =>
                      setNotifications((previous) =>
                        previous.map((notification) =>
                          notification.id === item.id
                            ? { ...notification, read: true }
                            : notification
                        )
                      )
                    }
                  >
                    <div className="notification-icon">
                      <Icon size={20} />
                    </div>

                    <div className="notification-content">
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                      <span>
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleString()
                          : "Recently"}
                      </span>
                    </div>

                    {!item.read && <span className="unread-dot" />}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </StudentLayout>
  );
}

export default StudentNotifications;
