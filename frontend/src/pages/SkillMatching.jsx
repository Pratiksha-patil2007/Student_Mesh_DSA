
import { useEffect, useMemo, useState } from "react";

import {
  Search,
  Users,
  RefreshCw,
  GraduationCap,
  BookOpen,
  Code,
  Award,
  Target,
  AlertCircle,
  ArrowRightLeft,
  Sparkles,
} from "lucide-react";

import StudentLayout from "../components/StudentLayout";

const API_URL = "http://localhost:5000/api/skill-matching";

function SkillMatching() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [proficiency, setProficiency] = useState("All");
  const [sortBy, setSortBy] = useState("highest");

  const fetchMatches = async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("token");

      if (!token) {
        setError("Please login again to view your skill matches.");
        setMatches([]);
        return;
      }

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load skill matches.");
      }

      setMatches(data.matches || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  // Search and filter matches
  const filteredMatches = useMemo(() => {
    let result = [...matches];

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((match) => {
        const studentName =
          match.student?.fullName?.toLowerCase() || "";

        const college =
          match.student?.college?.toLowerCase() || "";

        const learningSkills = match.skillsToLearn
          .map((skill) => skill.skill.toLowerCase())
          .join(" ");

        const teachingSkills = match.skillsToTeach
          .map((skill) => skill.skill.toLowerCase())
          .join(" ");

        return (
          studentName.includes(query) ||
          college.includes(query) ||
          learningSkills.includes(query) ||
          teachingSkills.includes(query)
        );
      });
    }

    if (proficiency !== "All") {
      result = result.filter((match) => {
        const allSkills = [
          ...match.skillsToLearn,
          ...match.skillsToTeach,
        ];

        return allSkills.some(
          (skill) => skill.proficiency === proficiency
        );
      });
    }

    result.sort((a, b) =>
      sortBy === "highest"
        ? b.matchScore - a.matchScore
        : a.matchScore - b.matchScore
    );

    return result;
  }, [matches, search, proficiency, sortBy]);

  const highestMatch =
    matches.length > 0
      ? Math.max(...matches.map((match) => match.matchScore))
      : 0;

  const averageMatch =
    matches.length > 0
      ? Math.round(
          matches.reduce(
            (total, match) => total + match.matchScore,
            0
          ) / matches.length
        )
      : 0;

  return (
    <StudentLayout>
      <div className="skill-matching-page">

        {/* Page Header */}
        <div className="matching-page-header">
          <div>
            <span className="matching-eyebrow">
              <Sparkles size={15} />
              INTELLIGENT PEER DISCOVERY
            </span>

            <h1>Skill Matching</h1>

            <p>
              Discover students whose skills and learning goals
              complement yours.
            </p>
          </div>

          <button
            className="matching-refresh-btn"
            onClick={fetchMatches}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "matching-spinning" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="matching-stats-grid">

          <div className="matching-stat-card">
            <div className="matching-stat-icon">
              <Users size={21} />
            </div>

            <div>
              <span>Compatible Students</span>
              <h2>{matches.length}</h2>
            </div>
          </div>

          <div className="matching-stat-card">
            <div className="matching-stat-icon">
              <Award size={21} />
            </div>

            <div>
              <span>Highest Match</span>
              <h2>{highestMatch}%</h2>
            </div>
          </div>

          <div className="matching-stat-card">
            <div className="matching-stat-icon">
              <Target size={21} />
            </div>

            <div>
              <span>Average Match</span>
              <h2>{averageMatch}%</h2>
            </div>
          </div>

          <div className="matching-stat-card">
            <div className="matching-stat-icon">
              <ArrowRightLeft size={21} />
            </div>

            <div>
              <span>Matching Method</span>
              <h2 className="matching-method-value">
                Two-Way
              </h2>
            </div>
          </div>

        </div>

        {/* Search and Filters */}
        <div className="matching-filter-section">

          <div className="matching-search-box">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search students, colleges or skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={proficiency}
            onChange={(e) => setProficiency(e.target.value)}
          >
            <option value="All">All Proficiency</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="highest">Highest Match</option>
            <option value="lowest">Lowest Match</option>
          </select>

        </div>

        {/* Loading */}
        {loading && (
          <div className="matching-state">
            <RefreshCw size={28} className="matching-spinning" />
            <h3>Finding compatible students...</h3>
            <p>Analyzing skills and learning goals.</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="matching-state matching-error">
            <AlertCircle size={30} />
            <h3>Unable to load matches</h3>
            <p>{error}</p>

            <button onClick={fetchMatches}>
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && matches.length === 0 && (
          <div className="matching-state">
            <Users size={35} />
            <h3>No compatible students found yet</h3>
            <p>
              Add your skills and learning goals, and encourage
              other students to complete their profiles.
            </p>
          </div>
        )}

        {/* No Search Results */}
        {!loading &&
          !error &&
          matches.length > 0 &&
          filteredMatches.length === 0 && (
            <div className="matching-state">
              <Search size={32} />
              <h3>No matching results</h3>
              <p>Try changing your search or filters.</p>
            </div>
          )}

        {/* Match Cards */}
        {!loading && !error && filteredMatches.length > 0 && (
          <div className="matching-results-section">

            <div className="matching-results-heading">
              <h2>Compatible Students</h2>
              <span>
                {filteredMatches.length}{" "}
                 {filteredMatches.length === 1 ? "student" : "students"} found
                </span>
            </div>

            <div
  className={`matching-cards-grid ${
    filteredMatches.length === 1 ? "single-match" : ""
  }`}
>

              {filteredMatches.map((match) => (
                <div
                  className="skill-match-card"
                  key={match.student._id}
                >

                  {/* Student Information */}
                  <div className="match-student-header">

                    <div className="match-avatar">
                      {match.student.profilePicture ? (
                        <img
                          src={match.student.profilePicture}
                          alt={match.student.fullName}
                        />
                      ) : (
                        match.student.fullName
                          ?.charAt(0)
                          .toUpperCase()
                      )}
                    </div>

                    <div className="match-student-info">
                      <h3>{match.student.fullName}</h3>

                      <p>
                        <GraduationCap size={15} />
                        {match.student.college || "College not provided"}
                      </p>
                    </div>

                    <div className="match-percentage">
                      <strong>{match.matchScore}%</strong>
                      <span>Match</span>
                    </div>

                  </div>

                  {/* Match Score */}
                  <div className="match-score-section">
                    <div className="match-score-label">
                      <span>Overall Compatibility</span>
                      <strong>{match.matchScore}%</strong>
                    </div>

                    <div className="match-progress-track">
                      <div
                        className="match-progress-fill"
                        style={{
                          width: `${match.matchScore}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Two Way Compatibility */}
                  <div className="match-compatibility-grid">

                    <div className="compatibility-box">
                      <div className="compatibility-heading">
                        <BookOpen size={17} />
                        <h4>You Can Learn</h4>
                      </div>

                      <p className="compatibility-subtitle">
                        Skills this student can teach you
                      </p>

                      {match.skillsToLearn.length > 0 ? (
                        <div className="match-skill-list">
                          {match.skillsToLearn.map((skill, index) => (
                            <div
                              className="match-skill-item"
                              key={`${skill.skill}-${index}`}
                            >
                              <span>{skill.skill}</span>
                              <small>{skill.proficiency}</small>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="no-compatible-skill">
                          No skills matched
                        </p>
                      )}
                    </div>

                    <div className="compatibility-box">
                      <div className="compatibility-heading">
                        <Code size={17} />
                        <h4>You Can Teach</h4>
                      </div>

                      <p className="compatibility-subtitle">
                        Skills you can teach this student
                      </p>

                      {match.skillsToTeach.length > 0 ? (
                        <div className="match-skill-list">
                          {match.skillsToTeach.map((skill, index) => (
                            <div
                              className="match-skill-item"
                              key={`${skill.skill}-${index}`}
                            >
                              <span>{skill.skill}</span>
                              <small>{skill.proficiency}</small>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="no-compatible-skill">
                          No skills matched
                        </p>
                      )}
                    </div>

                  </div>

                  <div className="match-card-footer">
                    <span>
                      <ArrowRightLeft size={15} />
                      Two-way learning compatibility
                    </span>
                  </div>

                </div>
              ))}

            </div>
          </div>
        )}

      </div>
    </StudentLayout>
  );
}

export default SkillMatching;
