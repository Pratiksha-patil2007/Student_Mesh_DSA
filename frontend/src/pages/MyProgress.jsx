
import { useEffect, useState } from "react";
import {
  TrendingUp,
  Target,
  CheckCircle,
  BookOpen,
  Award,
  Code2,
  Clock,
  BarChart3,
  RefreshCw,
  Activity,
} from "lucide-react";

import StudentLayout from "../components/StudentLayout";
import "../styles/MyProgress.css";

const API_URL = "http://localhost:5000/api/progress";

function MyProgress() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProgress = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load progress.");
      }

      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const overview = data?.overview;
  const skillStats = data?.skillStats;

  const formatDate = (date) => {
    if (!date) return "Not accessed yet";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <StudentLayout>
        <div className="progress-loading">
          <RefreshCw className="progress-spinner" size={30} />
          <p>Loading your learning progress...</p>
        </div>
      </StudentLayout>
    );
  }

  if (error) {
    return (
      <StudentLayout>
        <div className="progress-error">
          <p>{error}</p>
          <button onClick={fetchProgress}>Try Again</button>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="my-progress-page">
        <div className="progress-page-header">
          <div>
            <span className="progress-eyebrow">
              <Activity size={16} /> YOUR LEARNING ANALYTICS
            </span>
            <h1>My Progress</h1>
            <p>
              Track your learning journey, monitor achievements, and keep
              moving forward.
            </p>
          </div>

          <button className="progress-refresh-btn" onClick={fetchProgress}>
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* Overall Progress */}
        <div className="overall-progress-card">
          <div className="overall-progress-content">
            <div>
              <span className="overall-progress-label">
                OVERALL LEARNING PROGRESS
              </span>
              <h2>{overview.overallProgress}%</h2>
              <p>Keep learning. Every small step counts!</p>
            </div>

            <div className="overall-progress-icon">
              <TrendingUp size={35} />
            </div>
          </div>

          <div className="overall-progress-track">
            <div
              className="overall-progress-fill"
              style={{ width: `${overview.overallProgress}%` }}
            />
          </div>
        </div>

        {/* Overview Cards */}
        <div className="progress-stats-grid">
          <div className="progress-stat-card">
            <div className="progress-stat-icon goals">
              <Target size={23} />
            </div>
            <div>
              <p>Learning Goals</p>
              <h2>{overview.totalGoals}</h2>
              <span>{overview.completedGoals} completed</span>
            </div>
          </div>

          <div className="progress-stat-card">
            <div className="progress-stat-icon paths">
              <BookOpen size={23} />
            </div>
            <div>
              <p>Learning Paths</p>
              <h2>{overview.totalPaths}</h2>
              <span>{overview.completedPaths} completed</span>
            </div>
          </div>

          <div className="progress-stat-card">
            <div className="progress-stat-icon topics">
              <CheckCircle size={23} />
            </div>
            <div>
              <p>Topics Completed</p>
              <h2>{overview.completedTopics}</h2>
              <span>Out of {overview.totalTopics} topics</span>
            </div>
          </div>

          <div className="progress-stat-card">
            <div className="progress-stat-icon skills">
              <Award size={23} />
            </div>
            <div>
              <p>Total Skills</p>
              <h2>{skillStats.total}</h2>
              <span>{skillStats.advanced} advanced skills</span>
            </div>
          </div>
        </div>

        {/* Learning Goals and Skills */}
        <div className="progress-details-grid">
          <section className="progress-panel">
            <div className="progress-panel-heading">
              <div className="progress-panel-icon">
                <Target size={20} />
              </div>
              <div>
                <h2>Learning Goals</h2>
                <p>Your goal completion summary</p>
              </div>
            </div>

            <div className="goal-progress-summary">
              <div className="goal-summary-row">
                <span>Completed</span>
                <strong>{overview.completedGoals}</strong>
              </div>
              <div className="summary-track">
                <div
                  className="summary-fill completed"
                  style={{
                    width: `${
                      overview.totalGoals
                        ? (overview.completedGoals / overview.totalGoals) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <div className="goal-summary-row">
                <span>In Progress</span>
                <strong>{overview.inProgressGoals}</strong>
              </div>
              <div className="summary-track">
                <div
                  className="summary-fill in-progress"
                  style={{
                    width: `${
                      overview.totalGoals
                        ? (overview.inProgressGoals / overview.totalGoals) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <div className="goal-summary-row">
                <span>Not Started</span>
                <strong>{overview.notStartedGoals}</strong>
              </div>
              <div className="summary-track">
                <div
                  className="summary-fill not-started"
                  style={{
                    width: `${
                      overview.totalGoals
                        ? (overview.notStartedGoals / overview.totalGoals) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="progress-panel-footer">
              Average goal progress
              <strong>{overview.averageGoalProgress}%</strong>
            </div>
          </section>

          <section className="progress-panel">
            <div className="progress-panel-heading">
              <div className="progress-panel-icon skills-heading-icon">
                <Code2 size={20} />
              </div>
              <div>
                <h2>Skill Distribution</h2>
                <p>Your current proficiency levels</p>
              </div>
            </div>

            <div className="skill-distribution">
              <div className="skill-level-row">
                <span className="skill-level-dot beginner-dot" />
                <span>Beginner</span>
                <strong>{skillStats.beginner}</strong>
              </div>

              <div className="skill-level-row">
                <span className="skill-level-dot intermediate-dot" />
                <span>Intermediate</span>
                <strong>{skillStats.intermediate}</strong>
              </div>

              <div className="skill-level-row">
                <span className="skill-level-dot advanced-dot" />
                <span>Advanced</span>
                <strong>{skillStats.advanced}</strong>
              </div>
            </div>

            <div className="progress-panel-footer">
              Total skills
              <strong>{skillStats.total}</strong>
            </div>
          </section>
        </div>

        {/* Learning Paths */}
        <section className="progress-panel learning-path-progress-section">
          <div className="progress-section-heading">
            <div>
              <h2>
                <BookOpen size={21} /> Learning Path Progress
              </h2>
              <p>Monitor your progress in assigned learning paths.</p>
            </div>
            <span className="progress-count">
              {overview.totalPaths} Paths
            </span>
          </div>

          {data.paths.length === 0 ? (
            <div className="progress-empty">
              <BookOpen size={34} />
              <h3>No Assigned Learning Paths</h3>
              <p>
                Learning paths assigned to you will appear here.
              </p>
            </div>
          ) : (
            <div className="path-progress-list">
              {data.paths.map((path) => (
                <div className="path-progress-card" key={path._id}>
                  <div className="path-progress-top">
                    <div>
                      <h3>{path.title}</h3>
                      <p>{path.description || "Continue your learning journey."}</p>
                    </div>
                    <strong>{path.percentage}%</strong>
                  </div>

                  <div className="path-progress-track">
                    <div
                      className="path-progress-fill"
                      style={{ width: `${path.percentage}%` }}
                    />
                  </div>

                  <div className="path-progress-bottom">
                    <span>
                      <CheckCircle size={15} />
                      {path.completedTopics} of {path.totalTopics} topics completed
                    </span>
                    <span>
                      <Clock size={15} />
                      Last accessed: {formatDate(path.lastAccessedAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Activity */}
        <section className="progress-panel recent-activity-section">
          <div className="progress-section-heading">
            <div>
              <h2>
                <BarChart3 size={21} /> Recent Learning Activity
              </h2>
              <p>Your recently accessed learning paths.</p>
            </div>
          </div>

          {data.recentActivity.length === 0 ? (
            <div className="progress-empty">
              <Clock size={30} />
              <p>No recent learning activity yet.</p>
            </div>
          ) : (
            <div className="recent-activity-list">
              {data.recentActivity.map((activity) => (
                <div className="recent-activity-item" key={activity._id}>
                  <div className="recent-activity-icon">
                    <BookOpen size={19} />
                  </div>
                  <div>
                    <h3>{activity.title}</h3>
                    <p>
                      {activity.completedTopics} of {activity.totalTopics} topics
                      completed
                    </p>
                  </div>
                  <span>{formatDate(activity.lastAccessedAt)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </StudentLayout>
  );
}

export default MyProgress;
