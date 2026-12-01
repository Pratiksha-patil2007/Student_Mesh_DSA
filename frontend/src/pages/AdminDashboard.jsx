
import { useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  Network,
  Activity,
  Code,
  RefreshCw,
  ArrowUpRight,
  GraduationCap,
  Clock,
  UserPlus,
  Target,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../components/AdminLayout";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    students: 0,
    active: 0,
    blocked: 0,
    connections: 0,
    skills: 0,
    activities: 0,
  });

  const [recentStudents, setRecentStudents] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [weeklyActivity, setWeeklyActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [studentsRes, skillsRes, connectionsRes, activityRes] =
        await Promise.all([
          fetch("http://localhost:5000/api/admin/students", { headers }),
          fetch("http://localhost:5000/api/admin/skills", { headers }),
          fetch("http://localhost:5000/api/admin/connections", { headers }),
          fetch("http://localhost:5000/api/admin/activity", { headers }),
        ]);

      if (
        !studentsRes.ok ||
        !skillsRes.ok ||
        !connectionsRes.ok ||
        !activityRes.ok
      ) {
        throw new Error("Unable to load dashboard data.");
      }

      const [studentsData, skillsData, connectionsData, activityData] =
        await Promise.all([
          studentsRes.json(),
          skillsRes.json(),
          connectionsRes.json(),
          activityRes.json(),
        ]);

      const students = studentsData.students || [];
      const skills = skillsData.skills || [];
      const connections = connectionsData.connections || [];
      const activities = activityData.activities || [];

      setStats({
        students: students.length,
        active: students.filter((student) => student.status === "active").length,
        blocked: students.filter((student) => student.status === "blocked").length,
        connections: connectionsData.count ?? connections.length,
        skills: skills.length,
        activities: activityData.totalActivities ?? activities.length,
      });

      setRecentStudents(
        [...students]
          .sort(
            (a, b) =>
              new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
          )
          .slice(0, 5)
      );

      setRecentActivities(activities.slice(0, 6));

      // Calculate activity count for the last 7 days
      const days = Array.from({ length: 7 }, (_, index) => {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() - (6 - index));

        const count = activities.filter((item) => {
          const activityDate = new Date(item.date);
          return activityDate.toDateString() === date.toDateString();
        }).length;

        return {
          label: date.toLocaleDateString("en-IN", { weekday: "short" }),
          count,
        };
      });

      setWeeklyActivity(days);
    } catch (err) {
      console.error("Dashboard error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const statCards = [
    {
      title: "Total Students",
      value: stats.students,
      subtitle: "Registered students",
      icon: Users,
      color: "orange",
    },
    {
      title: "Active Students",
      value: stats.active,
      subtitle: "Active accounts",
      icon: UserCheck,
      color: "green",
    },
    {
      title: "Blocked Students",
      value: stats.blocked,
      subtitle: "Restricted accounts",
      icon: UserX,
      color: "red",
    },
    {
      title: "Connections",
      value: stats.connections,
      subtitle: "Student connections",
      icon: Network,
      color: "purple",
    },
    {
      title: "Skills Added",
      value: stats.skills,
      subtitle: "Platform skills",
      icon: Code,
      color: "blue",
    },
    {
      title: "Platform Activities",
      value: stats.activities,
      subtitle: "Recorded activities",
      icon: Activity,
      color: "teal",
    },
  ];

  const formatDate = (date) => {
    if (!date) return "Recently";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getInitials = (name = "Student") =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const maxActivity = Math.max(
    ...weeklyActivity.map((day) => day.count),
    1
  );

  return (
    <AdminLayout>
      <div className="admin-dashboard">
        <section className="admin-dashboard-hero">
          <div>
            <span className="admin-hero-tag">
              <GraduationCap size={16} /> STUDENTMESH ADMIN
            </span>
            <h1>Welcome back, Admin!</h1>
            <p>
              Here's your platform overview. Monitor students, connections,
              and activities from one place.
            </p>
          </div>

          <button
            className="admin-refresh-btn"
            onClick={fetchDashboardData}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? "admin-spin" : ""} />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </section>

        {error && (
          <div className="admin-dashboard-error">
            {error} Please check your login and backend server.
          </div>
        )}

        <div className="admin-dashboard-section-heading">
          <div>
            <h2>Platform Overview</h2>
            <p>Your platform statistics at a glance</p>
          </div>
          <span className="admin-live-status">
            <span /> Live data
          </span>
        </div>

        <section className="admin-dashboard-stats">
          {statCards.map((item) => {
            const Icon = item.icon;

            return (
              <div className="admin-dashboard-stat" key={item.title}>
                <div className={`admin-dashboard-stat-icon ${item.color}`}>
                  <Icon size={22} />
                </div>
                <div className="admin-dashboard-stat-content">
                  <p>{item.title}</p>
                  <h2>{loading ? "—" : item.value.toLocaleString("en-IN")}</h2>
                  <span>{item.subtitle}</span>
                </div>
              </div>
            );
          })}
        </section>

        <section className="admin-dashboard-main-grid">
          <div className="admin-dashboard-panel admin-activity-chart">
            <div className="admin-panel-heading">
              <div>
                <h2>Activity Overview</h2>
                <p>Platform activities over the last 7 days</p>
              </div>
              <div className="admin-panel-icon">
                <Activity size={19} />
              </div>
            </div>

            <div className="admin-chart">
              {weeklyActivity.map((day, index) => (
                <div className="admin-chart-column" key={index}>
                  <span className="admin-chart-value">{day.count}</span>
                  <div className="admin-chart-track">
                    <div
                      className="admin-chart-bar"
                      style={{
                        height: `${Math.max(
                          (day.count / maxActivity) * 100,
                          day.count > 0 ? 8 : 0
                        )}%`,
                      }}
                    />
                  </div>
                  <span className="admin-chart-label">{day.label}</span>
                </div>
              ))}
              {!loading && weeklyActivity.every((day) => day.count === 0) && (
                <p className="admin-chart-empty">
                  No recorded activities in the last 7 days.
                </p>
              )}
            </div>
          </div>

          <div className="admin-dashboard-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Quick Actions</h2>
                <p>Manage your platform</p>
              </div>
              <div className="admin-panel-icon">
                <Target size={19} />
              </div>
            </div>

            <div className="admin-quick-actions">
              <button onClick={() => navigate("/admin/students")}>
                <span className="admin-quick-icon orange">
                  <Users size={19} />
                </span>
                <span>
                  <strong>Manage Students</strong>
                  <small>View and manage accounts</small>
                </span>
                <ArrowUpRight size={17} />
              </button>

              <button onClick={() => navigate("/admin/skills")}>
                <span className="admin-quick-icon blue">
                  <Code size={19} />
                </span>
                <span>
                  <strong>Manage Skills</strong>
                  <small>Review student skills</small>
                </span>
                <ArrowUpRight size={17} />
              </button>

              <button onClick={() => navigate("/admin/connections")}>
                <span className="admin-quick-icon purple">
                  <Network size={19} />
                </span>
                <span>
                  <strong>Manage Connections</strong>
                  <small>Monitor connections</small>
                </span>
                <ArrowUpRight size={17} />
              </button>

              <button onClick={() => navigate("/admin/notifications")}>
                <span className="admin-quick-icon green">
                  <Activity size={19} />
                </span>
                <span>
                  <strong>Notifications</strong>
                  <small>View platform activity</small>
                </span>
                <ArrowUpRight size={17} />
              </button>
            </div>
          </div>
        </section>

        <section className="admin-dashboard-bottom-grid">
          <div className="admin-dashboard-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Recent Registrations</h2>
                <p>Latest students joining StudentMesh</p>
              </div>
              <button
                className="admin-view-all"
                onClick={() => navigate("/admin/students")}
              >
                View all <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="admin-recent-list">
              {loading ? (
                <p className="admin-empty-message">Loading students...</p>
              ) : recentStudents.length === 0 ? (
                <p className="admin-empty-message">No student registrations found.</p>
              ) : (
                recentStudents.map((student) => (
                  <div className="admin-recent-item" key={student._id}>
                    <div className="admin-student-avatar">
                      {student.profilePicture ? (
                        <img src={student.profilePicture} alt="" />
                      ) : (
                        getInitials(student.fullName)
                      )}
                    </div>
                    <div className="admin-recent-info">
                      <strong>{student.fullName}</strong>
                      <span>{student.email}</span>
                    </div>
                    <div className="admin-recent-date">
                      {formatDate(student.createdAt)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="admin-dashboard-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Recent Activities</h2>
                <p>What's happening on your platform</p>
              </div>
              <button
                className="admin-view-all"
                onClick={() => navigate("/admin/notifications")}
              >
                View all <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="admin-recent-list">
              {loading ? (
                <p className="admin-empty-message">Loading activities...</p>
              ) : recentActivities.length === 0 ? (
                <p className="admin-empty-message">No recent activities.</p>
              ) : (
                recentActivities.map((item, index) => (
                  <div className="admin-activity-item" key={`${item.type}-${item.email}-${item.date}-${index}`}>
                    <div className="admin-activity-dot">
                      {item.type === "registration" ? (
                        <UserPlus size={16} />
                      ) : item.type === "skill" ? (
                        <Code size={16} />
                      ) : item.type.includes("connection") ? (
                        <Network size={16} />
                      ) : (
                        <Activity size={16} />
                      )}
                    </div>
                    <div className="admin-activity-info">
                      <strong>{item.title}</strong>
                      <p>{item.description}</p>
                      <span>
                        <Clock size={12} /> {formatDate(item.date)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

export default AdminDashboard;
