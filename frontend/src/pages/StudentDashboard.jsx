
import { useEffect, useState } from "react";
import {
  Users,
  BookOpen,
  Target,
  TrendingUp,
  ArrowRight,
  Code,
  Trophy,
  Sparkles,
  Compass,
  GraduationCap,
  UserRound,
  Network,
} from "lucide-react";

import StudentLayout from "../components/StudentLayout";

function StudentDashboard() {
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const firstName = user.fullName?.split(" ")[0] || "Student";

  const [stats, setStats] = useState({
    connections: 0,
    skills: 0,
    goals: 0,
    inProgress: 0,
    progress: 0,
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = sessionStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        const [skillsRes, goalsRes, connectionsRes] = await Promise.all([
          fetch("http://localhost:5000/api/skills", { headers }),
          fetch("http://localhost:5000/api/learning-goals", { headers }),
          fetch("http://localhost:5000/api/connections", { headers }),
        ]);

        if (!skillsRes.ok || !goalsRes.ok || !connectionsRes.ok) {
          throw new Error("Unable to load dashboard statistics.");
        }

        const skillsData = await skillsRes.json();
        const goalsData = await goalsRes.json();
        const connectionsData = await connectionsRes.json();

        const skills = skillsData.skills || [];
        const goals = goalsData.goals || [];
        const connections = connectionsData.connections || [];

        const inProgress = goals.filter((goal) => {
          const progress = Number(goal.progress) || 0;
          return progress > 0 && progress < 100;
        }).length;

        const totalProgress = goals.reduce(
          (total, goal) => total + (Number(goal.progress) || 0),
          0
        );

        const averageProgress = goals.length
          ? Math.round(totalProgress / goals.length)
          : 0;

        setStats({
          connections: connectionsData.count ?? connections.length,
          skills: skills.length,
          goals: goals.length,
          inProgress,
          progress: averageProgress,
        });
      } catch (error) {
        console.error("Dashboard data error:", error);
      }
    };

    fetchDashboardData();
  }, []);

  const StatCard = ({ title, value, subtitle, icon: Icon }) => (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #edf0f2",
        borderRadius: "14px",
        padding: "22px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        minWidth: 0,
        boxShadow: "0 3px 12px rgba(0,0,0,0.03)",
      }}
    >
      <div>
        <p style={{ color: "#78838d", fontSize: "13px", margin: "0 0 9px" }}>
          {title}
        </p>
        <h2 style={{ color: "#17243a", fontSize: "27px", margin: "0 0 7px" }}>
          {value}
        </h2>
        <p style={{ color: "#929ba3", fontSize: "12px", margin: 0 }}>
          {subtitle}
        </p>
      </div>

      <div
        style={{
          width: "48px",
          height: "48px",
          minWidth: "48px",
          borderRadius: "12px",
          background: "#fff0e5",
          color: "#f47b20",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon size={23} />
      </div>
    </div>
  );

  return (
    <StudentLayout>
      <div className="student-dashboard-home">

        {/* Welcome Banner */}
        <section className="dashboard-hero">
          <div className="dashboard-hero-content">
            <span className="dashboard-hero-label">
              <Sparkles size={15} /> YOUR LEARNING SPACE
            </span>

            <h1>
              Hey, {firstName}! <span>👋</span>
            </h1>

            <p>
              Every skill you learn brings you one step closer to your goals.
              Keep learning, keep growing!
            </p>

            <div className="dashboard-hero-actions">
              <a href="/my-skills" className="dashboard-primary-action">
                Explore My Skills <ArrowRight size={17} />
              </a>

              <a href="/learning-goals" className="dashboard-secondary-action">
                View Goals
              </a>
            </div>
          </div>

          <div className="dashboard-hero-illustration">
            <div className="hero-circle hero-circle-one"></div>
            <div className="hero-circle hero-circle-two"></div>
            <div className="hero-icon-card">
              <GraduationCap size={65} />
            </div>
            <Sparkles className="hero-sparkle" size={25} />
          </div>
        </section>

        {/* Statistics */}
        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-section-label">YOUR ACTIVITY</span>
              <h2>Learning Overview</h2>
            </div>

            <span className="dashboard-live-label">
              <span></span> Your workspace
            </span>
          </div>

          <div className="student-stats-grid">
            <StatCard
              title="My Connections"
              value={stats.connections}
              subtitle="Students connected"
              icon={Users}
            />

            <StatCard
              title="My Skills"
              value={stats.skills}
              subtitle="Skills in your profile"
              icon={BookOpen}
            />

            <StatCard
              title="Learning Goals"
              value={stats.goals}
              subtitle={`${stats.inProgress} goals in progress`}
              icon={Target}
            />

            <StatCard
              title="Learning Progress"
              value={`${stats.progress}%`}
              subtitle="Average goal completion"
              icon={TrendingUp}
            />
          </div>
        </section>

        {/* Main Dashboard Grid */}
        <section className="dashboard-main-grid">

          {/* Learning Progress */}
          <div className="dashboard-panel progress-panel">
            <div className="dashboard-panel-heading">
              <div>
                <span className="dashboard-section-label">KEEP IMPROVING</span>
                <h3>Your Learning Journey</h3>
              </div>

              <div className="dashboard-panel-icon">
                <TrendingUp size={21} />
              </div>
            </div>

            <p className="dashboard-panel-description">
              Track your progress and stay consistent with your learning goals.
            </p>

            <div className="progress-summary">
              <div>
                <span>Overall Progress</span>
                <h2>{stats.progress}%</h2>
              </div>
              <Trophy size={35} />
            </div>

            <div className="dashboard-progress-track">
              <div
                className="dashboard-progress-fill"
                style={{ width: `${stats.progress}%` }}
              ></div>
            </div>

            <div className="progress-footer">
              <span>
                {stats.progress === 100
                  ? "Amazing! All your goals are complete."
                  : "Keep going! You're making progress."}
              </span>

              <a href="/my-progress">
                View Details <ArrowRight size={15} />
              </a>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="dashboard-panel quick-actions-panel">
            <div className="dashboard-panel-heading">
              <div>
                <span className="dashboard-section-label">GET STARTED</span>
                <h3>Quick Actions</h3>
              </div>

              <div className="dashboard-panel-icon">
                <Compass size={21} />
              </div>
            </div>

            <a href="/my-skills" className="dashboard-quick-action">
              <span className="quick-action-icon orange">
                <Code size={20} />
              </span>
              <span>
                <strong>Manage Skills</strong>
                <small>Add and update your skills</small>
              </span>
              <ArrowRight size={18} />
            </a>

            <a href="/learning-goals" className="dashboard-quick-action">
              <span className="quick-action-icon purple">
                <Target size={20} />
              </span>
              <span>
                <strong>Learning Goals</strong>
                <small>Set your next learning target</small>
              </span>
              <ArrowRight size={18} />
            </a>

            <a href="/find-mentors" className="dashboard-quick-action">
              <span className="quick-action-icon green">
                <Users size={20} />
              </span>
              <span>
                <strong>Find Mentors</strong>
                <small>Learn from other students</small>
              </span>
              <ArrowRight size={18} />
            </a>

            <a href="/connections" className="dashboard-quick-action">
              <span className="quick-action-icon blue">
                <Network size={20} />
              </span>
              <span>
                <strong>My Connections</strong>
                <small>Explore your student network</small>
              </span>
              <ArrowRight size={18} />
            </a>
          </div>
        </section>

        {/* Bottom Section */}
        <section className="dashboard-bottom-grid">
          <div className="dashboard-bottom-card">
            <div className="bottom-card-icon">
              <BookOpen size={23} />
            </div>

            <div>
              <h3>Learn Something New</h3>
              <p>
                Choose a new technology and start building your knowledge.
              </p>
              <a href="/learning-paths">
                Explore Learning Paths <ArrowRight size={16} />
              </a>
            </div>
          </div>

          <div className="dashboard-bottom-card">
            <div className="bottom-card-icon purple">
              <UserRound size={23} />
            </div>

            <div>
              <h3>Build Your Community</h3>
              <p>
                Connect, collaborate and exchange knowledge with peers.
              </p>
              <a href="/find-mentors">
                Discover Students <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </section>
      </div>
    </StudentLayout>
  );
}

export default StudentDashboard;
