
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  RefreshCw,
  GraduationCap,
  Code,
  Award,
  Target,
  AlertCircle,
} from "lucide-react";
import StudentLayout from "../components/StudentLayout";

const API_URL = "http://localhost:5000/api/mentors";

function FindMentors() {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [proficiency, setProficiency] = useState("All");

  // Fetch recommended mentors
  const fetchMentors = async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("token");

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch mentors.");
      }

      setMentors(data.mentors || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentors();
  }, []);

  // Search and proficiency filters
  const filteredMentors = useMemo(() => {
    return mentors.filter((mentor) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        mentor.fullName?.toLowerCase().includes(searchText) ||
        mentor.college?.toLowerCase().includes(searchText) ||
        mentor.matchedSkills?.some((skill) =>
          skill.skill?.toLowerCase().includes(searchText)
        );

      const matchesProficiency =
        proficiency === "All" ||
        mentor.matchedSkills?.some(
          (skill) => skill.proficiency === proficiency
        );

      return matchesSearch && matchesProficiency;
    });
  }, [mentors, search, proficiency]);

  return (
    <StudentLayout>
      <div className="find-mentors-page">

        {/* Page Heading */}
        <div className="find-mentors-header">
          <div>
            <span className="find-mentors-eyebrow">
              STUDENT NETWORK
            </span>

            <h1>Find Mentors</h1>

            <p>
              Discover students who can help you achieve
              your learning goals.
            </p>
          </div>

          <button
            className="mentor-refresh-btn"
            onClick={fetchMentors}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="mentor-stats-grid">
          <div className="mentor-stat-card">
            <div className="mentor-stat-icon">
              <Users size={21} />
            </div>
            <div>
              <h3>{mentors.length}</h3>
              <p>Recommended Mentors</p>
            </div>
          </div>

          <div className="mentor-stat-card">
            <div className="mentor-stat-icon">
              <Target size={21} />
            </div>
            <div>
              <h3>
                {mentors.length > 0
                  ? Math.max(...mentors.map((m) => m.matchScore))
                  : 0}%
              </h3>
              <p>Highest Match Score</p>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mentor-filter-section">
          <div className="mentor-search-box">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search by name, college or skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={proficiency}
            onChange={(e) => setProficiency(e.target.value)}
          >
            <option value="All">All Proficiency Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        {/* Mentor Results */}
        <div className="mentor-results-heading">
          <div>
            <h2>Suggested Mentors</h2>
            <p>
              {filteredMentors.length} mentor
              {filteredMentors.length !== 1 ? "s" : ""} found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="mentor-message">
            <RefreshCw size={25} className="mentor-loading-icon" />
            <p>Finding suitable mentors...</p>
          </div>
        ) : error ? (
          <div className="mentor-message mentor-error">
            <AlertCircle size={25} />
            <p>{error}</p>
            <button onClick={fetchMentors}>Try Again</button>
          </div>
        ) : mentors.length === 0 ? (
          <div className="mentor-message">
            <Users size={35} />
            <h3>No mentors found yet</h3>
            <p>
              Add learning goals and check back when other
              students have matching skills.
            </p>
          </div>
        ) : filteredMentors.length === 0 ? (
          <div className="mentor-message">
            <Search size={30} />
            <h3>No matching results</h3>
            <p>Try changing your search or proficiency filter.</p>
          </div>
        ) : (
          <div className="mentor-cards-grid">
            {filteredMentors.map((mentor) => (
              <div className="mentor-card" key={mentor._id}>

                {/* Card Header */}
                <div className="mentor-card-header">
                  <div className="mentor-avatar">
                    {mentor.profilePicture ? (
                      <img
                        src={mentor.profilePicture}
                        alt={mentor.fullName}
                      />
                    ) : (
                      mentor.fullName?.charAt(0).toUpperCase()
                    )}
                  </div>

                  <div className="mentor-profile-info">
                    <h3>{mentor.fullName}</h3>
                    <p>
                      <GraduationCap size={15} />
                      {mentor.college || "College not provided"}
                    </p>
                  </div>
                </div>

                {/* Match Score */}
                <div className="mentor-match-section">
                  <div className="mentor-match-info">
                    <span>Learning Goal Match</span>
                    <strong>{mentor.matchScore}%</strong>
                  </div>

                  <div className="mentor-progress-track">
                    <div
                      className="mentor-progress-fill"
                      style={{
                        width: `${mentor.matchScore}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Matched Skills */}
                <div className="mentor-skills-section">
                  <h4>
                    <Code size={16} />
                    Matching Skills
                  </h4>

                  <div className="mentor-skill-list">
                    {mentor.matchedSkills.map((skill, index) => (
                      <div
                        className="mentor-skill-item"
                        key={`${skill.skill}-${index}`}
                      >
                        <div>
                          <span>{skill.skill}</span>
                          <small>
                            <Award size={13} />
                            {skill.proficiency}
                          </small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}

export default FindMentors;
