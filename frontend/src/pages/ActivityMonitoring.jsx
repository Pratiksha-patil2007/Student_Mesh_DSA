
import { useEffect, useMemo, useState } from "react";
import "../styles/ActivityMonitoring.css";
import {
  Activity,
  Users,
  Code2,
  Target,
  UserPlus,
  UserCheck,
  RefreshCw,
  Clock,
  CalendarDays,
  Filter,
} from "lucide-react";

import AdminLayout from "../components/AdminLayout";

const API_URL = "http://localhost:5000/api/admin/activity";

function ActivityMonitoring() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("token");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch activities.");
      }

      setActivities(data.activities || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const stats = useMemo(() => {
    return {
      total: activities.length,
      registrations: activities.filter(
        (item) => item.type === "registration"
      ).length,
      skills: activities.filter(
        (item) => item.type === "skill"
      ).length,
      goals: activities.filter(
        (item) =>
          item.type === "learning_goal" ||
          item.type === "goal_updated"
      ).length,
      connections: activities.filter(
        (item) =>
          item.type === "connection_request" ||
          item.type === "connection_accepted"
      ).length,
    };
  }, [activities]);

  const filteredActivities = activities.filter((item) => {
    if (filter === "all") return true;
    if (filter === "goals") {
      return (
        item.type === "learning_goal" ||
        item.type === "goal_updated"
      );
    }
    if (filter === "connections") {
      return (
        item.type === "connection_request" ||
        item.type === "connection_accepted"
      );
    }
    return item.type === filter;
  });

  const getIcon = (type) => {
    switch (type) {
      case "registration":
        return <UserPlus size={18} />;
      case "skill":
        return <Code2 size={18} />;
      case "learning_goal":
      case "goal_updated":
        return <Target size={18} />;
      case "connection_request":
        return <Users size={18} />;
      case "connection_accepted":
        return <UserCheck size={18} />;
      default:
        return <Activity size={18} />;
    }
  };

  const getCategory = (type) => {
    switch (type) {
      case "registration":
        return "Registration";
      case "skill":
        return "Skill";
      case "learning_goal":
        return "Learning Goal";
      case "goal_updated":
        return "Goal Updated";
      case "connection_request":
        return "Connection Request";
      case "connection_accepted":
        return "Connection Accepted";
      default:
        return "Activity";
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <AdminLayout>
      <div className="activity-page">
        <div className="activity-page-header">
          <div>
            <h1>Activity Monitoring</h1>
            <p>
              Monitor student registrations, skills, learning goals
              and connections.
            </p>
          </div>

          <button
            className="activity-refresh-btn"
            onClick={fetchActivities}
            disabled={loading}
          >
            <RefreshCw size={16} />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {error && <div className="activity-error">{error}</div>}

        <div className="activity-stats-grid">
          <div className="activity-stat-card">
            <div className="activity-stat-icon purple">
              <Activity />
            </div>
            <div>
              <p>Total Activities</p>
              <h2>{stats.total}</h2>
            </div>
          </div>

          <div className="activity-stat-card">
            <div className="activity-stat-icon blue">
              <UserPlus />
            </div>
            <div>
              <p>Registrations</p>
              <h2>{stats.registrations}</h2>
            </div>
          </div>

          <div className="activity-stat-card">
            <div className="activity-stat-icon orange">
              <Code2 />
            </div>
            <div>
              <p>Skills Added</p>
              <h2>{stats.skills}</h2>
            </div>
          </div>

          <div className="activity-stat-card">
            <div className="activity-stat-icon green">
              <Target />
            </div>
            <div>
              <p>Goal Activities</p>
              <h2>{stats.goals}</h2>
            </div>
          </div>

          <div className="activity-stat-card">
            <div className="activity-stat-icon pink">
              <Users />
            </div>
            <div>
              <p>Connection Activities</p>
              <h2>{stats.connections}</h2>
            </div>
          </div>
        </div>

        <div className="activity-timeline-card">
          <div className="activity-timeline-header">
            <div>
              <h2>Recent Activity</h2>
              <p>Latest student activities on StudentMesh</p>
            </div>

            <div className="activity-filter-control">
              <Filter size={16} />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All Activities</option>
                <option value="registration">Registrations</option>
                <option value="skill">Skills</option>
                <option value="goals">Learning Goals</option>
                <option value="connections">Connections</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="activity-empty">
              Loading activities...
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="activity-empty">
              No activities found.
            </div>
          ) : (
            <div className="activity-timeline">
              {filteredActivities.map((item, index) => (
                <div
                  className="activity-timeline-item"
                  key={`${item.type}-${item.date}-${index}`}
                >
                  <div className={`activity-timeline-icon ${item.type}`}>
                    {getIcon(item.type)}
                  </div>

                  <div className="activity-timeline-content">
                    <div className="activity-item-top">
                      <h3>{item.title}</h3>
                      <span className={`activity-type-badge ${item.type}`}>
                        {getCategory(item.type)}
                      </span>
                    </div>

                    <p>{item.description}</p>

                    <div className="activity-item-meta">
                      <span>
                        <Users size={14} />
                        {item.student}
                      </span>

                      <span>
                        <CalendarDays size={14} />
                        {formatDate(item.date)}
                      </span>
                    </div>

                    <small>{item.email}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

export default ActivityMonitoring;
