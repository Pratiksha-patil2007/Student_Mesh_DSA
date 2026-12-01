
import { useEffect, useMemo, useState } from "react";
import {
  Code,
  Layers,
  Search,
  RefreshCw,
  Trash2,
  Award,
  X,
} from "lucide-react";

import AdminLayout from "../components/AdminLayout";
import "../styles/ManageSkills.css";

const API_URL = "http://localhost:5000/api/admin/skills";

function ManageSkills() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [levelFilter, setLevelFilter] = useState("All");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchSkills = async () => {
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
        throw new Error(data.message || "Failed to fetch skills.");
      }

      setSkills(data.skills || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const categories = useMemo(
    () => [...new Set(skills.map((skill) => skill.category))],
    [skills]
  );

  const filteredSkills = useMemo(() => {
    return skills.filter((skill) => {
      const studentName = skill.student?.fullName || "";
      const studentEmail = skill.student?.email || "";

      const searchMatch =
        skill.skillName.toLowerCase().includes(search.toLowerCase()) ||
        studentName.toLowerCase().includes(search.toLowerCase()) ||
        studentEmail.toLowerCase().includes(search.toLowerCase());

      const categoryMatch =
        categoryFilter === "All" || skill.category === categoryFilter;

      const levelMatch =
        levelFilter === "All" || skill.proficiency === levelFilter;

      return searchMatch && categoryMatch && levelMatch;
    });
  }, [skills, search, categoryFilter, levelFilter]);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this skill?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");
      setMessage("");

      const token = sessionStorage.getItem("token");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete skill.");
      }

      setSkills((prev) => prev.filter((skill) => skill._id !== id));
      setMessage("Skill deleted successfully.");
    } catch (err) {
      setError(err.message || "Failed to delete skill.");
    } finally {
      setDeletingId(null);
    }
  };

  const totalCategories = categories.length;

  const advancedCount = skills.filter(
    (skill) => skill.proficiency === "Advanced"
  ).length;

  const intermediateCount = skills.filter(
    (skill) => skill.proficiency === "Intermediate"
  ).length;

  const beginnerCount = skills.filter(
    (skill) => skill.proficiency === "Beginner"
  ).length;

  return (
    <AdminLayout>
      <div className="manage-skills-page">
        <div className="manage-skills-header">
          <div>
            <h1>Manage Skills</h1>
            <p>Monitor and manage skills added by students.</p>
          </div>

          <button
            className="skills-refresh-btn"
            onClick={fetchSkills}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {message && (
          <div className="skills-message success">
            <span>{message}</span>
            <button onClick={() => setMessage("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {error && (
          <div className="skills-message error">
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        <div className="skills-stats-grid">
          <div className="skills-stat-card">
            <div className="skills-stat-icon blue">
              <Code size={22} />
            </div>
            <div>
              <p>Total Skills</p>
              <h2>{skills.length}</h2>
            </div>
          </div>

          <div className="skills-stat-card">
            <div className="skills-stat-icon purple">
              <Layers size={22} />
            </div>
            <div>
              <p>Categories</p>
              <h2>{totalCategories}</h2>
            </div>
          </div>

          <div className="skills-stat-card">
            <div className="skills-stat-icon green">
              <Award size={22} />
            </div>
            <div>
              <p>Advanced</p>
              <h2>{advancedCount}</h2>
            </div>
          </div>

          <div className="skills-stat-card">
            <div className="skills-stat-icon orange">
              <Award size={22} />
            </div>
            <div>
              <p>Intermediate / Beginner</p>
              <h2>{intermediateCount + beginnerCount}</h2>
            </div>
          </div>
        </div>

        <div className="skills-table-card">
          <div className="skills-table-heading">
            <div>
              <h2>Student Skills</h2>
              <p>All skills registered on the platform</p>
            </div>
            <span className="skills-count">
              {filteredSkills.length} Records
            </span>
          </div>

          <div className="skills-filters">
            <div className="skills-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search skill, student or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
            >
              <option value="All">All Proficiency</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          {loading ? (
            <div className="skills-loading">
              <RefreshCw className="skills-loader" size={25} />
              <p>Loading skills...</p>
            </div>
          ) : filteredSkills.length === 0 ? (
            <div className="skills-empty">
              <Code size={35} />
              <h3>No skills found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          ) : (
            <div className="skills-table-wrapper">
              <table className="skills-table">
                <thead>
                  <tr>
                    <th>Skill</th>
                    <th>Student</th>
                    <th>Category</th>
                    <th>Proficiency</th>
                    <th>Added On</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredSkills.map((skill) => (
                    <tr key={skill._id}>
                      <td>
                        <div className="skill-name-cell">
                          <div className="skill-small-icon">
                            <Code size={17} />
                          </div>
                          <strong>{skill.skillName}</strong>
                        </div>
                      </td>

                      <td>
                        <div className="skill-student-cell">
                          <strong>
                            {skill.student?.fullName || "Unknown Student"}
                          </strong>
                          <span>
                            {skill.student?.email || "No email"}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span className="skill-category">
                          {skill.category}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`skill-level ${skill.proficiency.toLowerCase()}`}
                        >
                          {skill.proficiency}
                        </span>
                      </td>

                      <td>
                        {new Date(skill.createdAt).toLocaleDateString()}
                      </td>

                      <td>
                        <button
                          className="skill-delete-btn"
                          title="Delete skill"
                          disabled={deletingId === skill._id}
                          onClick={() => handleDelete(skill._id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

export default ManageSkills;
