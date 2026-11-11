
import {
  Users,
  BookOpen,
  Target,
  TrendingUp,
  ArrowRight,
  Code,
} from "lucide-react";

import StudentLayout from "../components/StudentLayout";
import StudentStatCard from "../components/StudentStatCard";

function StudentDashboard() {
  return (
    <StudentLayout>
      {/* Welcome Section */}
      <section className="student-welcome-section">
        <div>
          <span className="welcome-label">STUDENT OVERVIEW</span>
          <h1>Welcome to StudentMesh! 👋</h1>
          <p>
            Learn together, share your knowledge, and grow your technical skills.
          </p>
        </div>

        <div className="welcome-icon">
          <Code size={42} />
        </div>
      </section>

      {/* Statistics */}
      <section className="student-stats-grid">
        <StudentStatCard
          title="My Connections"
          value="12"
          subtitle="Students connected"
          icon={Users}
        />

        <StudentStatCard
          title="Skills Learned"
          value="05"
          subtitle="Skills completed"
          icon={BookOpen}
        />

        <StudentStatCard
          title="Learning Goals"
          value="08"
          subtitle="Goals in progress"
          icon={Target}
        />

        <StudentStatCard
          title="Learning Progress"
          value="68%"
          subtitle="Overall progress"
          icon={TrendingUp}
        />
      </section>

      {/* Bottom Sections */}
      <section className="student-dashboard-grid">
        <div className="dashboard-content-card">
          <div className="dashboard-card-heading">
            <div>
              <h3>Getting Started</h3>
              <p>Build your learning journey</p>
            </div>
            <ArrowRight size={20} />
          </div>

          <div className="getting-started-item">
            <span className="step-number">01</span>
            <div>
              <h4>Complete Your Profile</h4>
              <p>Add your details and introduce yourself.</p>
            </div>
          </div>

          <div className="getting-started-item">
            <span className="step-number">02</span>
            <div>
              <h4>Add Your Skills</h4>
              <p>Share the technical skills you already know.</p>
            </div>
          </div>

          <div className="getting-started-item">
            <span className="step-number">03</span>
            <div>
              <h4>Set Learning Goals</h4>
              <p>Choose the skills you want to learn.</p>
            </div>
          </div>
        </div>

        <div className="dashboard-content-card">
          <h3>Quick Overview</h3>
          <p className="overview-description">
            Your StudentMesh learning journey starts here.
          </p>

          <div className="overview-highlight">
            <div className="overview-highlight-icon">
              <Users size={22} />
            </div>
            <div>
              <h4>Peer Learning</h4>
              <p>Connect with students and exchange knowledge.</p>
            </div>
          </div>

          <div className="overview-highlight">
            <div className="overview-highlight-icon">
              <Target size={22} />
            </div>
            <div>
              <h4>Skill Development</h4>
              <p>Discover your skill gaps and improve continuously.</p>
            </div>
          </div>
        </div>
      </section>
    </StudentLayout>
  );
}

export default StudentDashboard;
