
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Code2,
  Database,
  Globe,
  Brain,
  Layers,
  Pencil,
  Trash2,
  X,
  Sparkles,
  TrendingUp,
  Award,
  LoaderCircle,
} from "lucide-react";

import StudentLayout from "../components/StudentLayout";

const API_URL = "http://localhost:5000/api/skills";

const categories = [
  "Programming",
  "Web Development",
  "Database",
  "Data Structures & Algorithms",
  "Artificial Intelligence",
  "Tools & Technologies",
  "Other",
];

const proficiencyLevels = ["Beginner", "Intermediate", "Advanced"];

const categoryIcons = {
  Programming: Code2,
  "Web Development": Globe,
  Database: Database,
  "Data Structures & Algorithms": Layers,
  "Artificial Intelligence": Brain,
  "Tools & Technologies": Sparkles,
  Other: Award,
};

function MySkills() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [levelFilter, setLevelFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    skillName: "",
    category: "Programming",
    proficiency: "Beginner",
  });

  const token = sessionStorage.getItem("token");

  const fetchSkills = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load skills.");
      }

      setSkills(data.skills || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const stats = useMemo(() => ({
    total: skills.length,
    beginner: skills.filter((s) => s.proficiency === "Beginner").length,
    intermediate: skills.filter((s) => s.proficiency === "Intermediate").length,
    advanced: skills.filter((s) => s.proficiency === "Advanced").length,
  }), [skills]);

  
const filteredSkills = useMemo(() => {
  return skills.filter((skill) => {
    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      skill.skillName.toLowerCase().includes(searchText) ||
      skill.category.toLowerCase().includes(searchText);

    const matchesCategory =
      categoryFilter === "All" || skill.category === categoryFilter;

    const matchesLevel =
      levelFilter === "All" || skill.proficiency === levelFilter;

    return matchesSearch && matchesCategory && matchesLevel;
  });
}, [skills, search, categoryFilter, levelFilter]);

const hasActiveFilters =
  search.trim() !== "" ||
  categoryFilter !== "All" ||
  levelFilter !== "All";

const clearFilters = () => {
  setSearch("");
  setCategoryFilter("All");
  setLevelFilter("All");
};


  const openAddModal = () => {
    setEditingSkill(null);
    setFormData({
      skillName: "",
      category: "Programming",
      proficiency: "Beginner",
    });
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (skill) => {
    setEditingSkill(skill);
    setFormData({
      skillName: skill.skillName,
      category: skill.category,
      proficiency: skill.proficiency,
    });
    setFormError("");
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.skillName.trim()) {
      setFormError("Please enter a skill name.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      const url = editingSkill
        ? `${API_URL}/${editingSkill._id}`
        : API_URL;

      const response = await fetch(url, {
        method: editingSkill ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          skillName: formData.skillName.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save skill.");
      }

      setShowModal(false);
      await fetchSkills();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this skill?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete skill.");
      }

      await fetchSkills();
    } catch (err) {
      alert(err.message);
    }
  };

  const getLevelWidth = (level) => {
    if (level === "Beginner") return "33%";
    if (level === "Intermediate") return "66%";
    return "100%";
  };

  return (
    <StudentLayout>
      <div className="my-skills-page">

        <div className="skills-page-header">
          <div>
            <span className="skills-eyebrow">
              <Sparkles size={15} /> YOUR LEARNING JOURNEY
            </span>
            <h1>My Skills</h1>
            <p>Showcase your strengths and keep growing your skill set.</p>
          </div>

          <button className="skills-add-btn" onClick={openAddModal}>
            <Plus size={19} /> Add New Skill
          </button>
        </div>

        <div className="skills-stats-grid">
          <div className="skills-stat-card">
            <div className="skills-stat-icon navy"><Layers /></div>
            <div><p>Total Skills</p><h2>{stats.total}</h2></div>
          </div>

          <div className="skills-stat-card">
            <div className="skills-stat-icon blue"><Code2 /></div>
            <div><p>Beginner</p><h2>{stats.beginner}</h2></div>
          </div>

          <div className="skills-stat-card">
            <div className="skills-stat-icon purple"><TrendingUp /></div>
            <div><p>Intermediate</p><h2>{stats.intermediate}</h2></div>
          </div>

          <div className="skills-stat-card">
            <div className="skills-stat-icon green"><Award /></div>
            <div><p>Advanced</p><h2>{stats.advanced}</h2></div>
          </div>
        </div>

        <div className="skills-section">
          <div className="skills-section-heading">
            <div>
              <h2>My Skill Collection</h2>
              <p>Manage your technical and professional skills.</p>
            </div>
             <span className="skills-count">
  Showing {filteredSkills.length} of {skills.length} Skills
</span>
          </div>

          <div className="skills-filters">
            <div className="skills-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search your skills..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
                {hasActiveFilters && (
  <button
    type="button"
    className="skills-clear-btn"
    onClick={clearFilters}
  >
    <X size={15} />
    Clear Filters
  </button>
)}
              <option value="All">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
            >
              <option value="All">All Levels</option>
              {proficiencyLevels.map((level) => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="skills-message">
              <LoaderCircle className="skills-loader" size={28} />
              <p>Loading your skills...</p>
            </div>
          ) : error ? (
            <div className="skills-message skills-error">
              <p>{error}</p>
              <button onClick={fetchSkills}>Try Again</button>
            </div>
          ) : filteredSkills.length === 0 ? (
            <div className="skills-empty">
               <p>
  {skills.length === 0
    ? "Add your first skill and showcase what you know."
    : hasActiveFilters
    ? "No skills match your selected filters. Try different filters or clear them."
    : "No skills available. Add a new skill to get started."}
</p>
              <h3>{skills.length === 0 ? "Start Building Your Skill Set" : "No Skills Found"}</h3>
              <p>
                {skills.length === 0
                  ? "Add your first skill and showcase what you know."
                  : "Try changing your search or filters."}
              </p>
              {skills.length === 0 && (
                <button className="skills-add-btn" onClick={openAddModal}>
                  <Plus size={18} /> Add Your First Skill
                </button>
              )}
            </div>
          ) : (
            <div className="skills-cards-grid">
              {filteredSkills.map((skill) => {
                const Icon = categoryIcons[skill.category] || Award;

                return (
                  <div className="my-skill-card" key={skill._id}>
                    <div className="my-skill-card-top">
                      <div className="my-skill-icon"><Icon size={23} /></div>
                      <div className="my-skill-actions">
                        <button title="Edit skill" onClick={() => openEditModal(skill)}>
                          <Pencil size={16} />
                        </button>
                        <button title="Delete skill" onClick={() => handleDelete(skill._id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <h3>{skill.skillName}</h3>
                    <p className="my-skill-category">{skill.category}</p>

                    <div className="my-skill-level-row">
                      <span>Proficiency</span>
                      <strong>{skill.proficiency}</strong>
                    </div>

                    <div className="my-skill-progress">
                      <div style={{ width: getLevelWidth(skill.proficiency) }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {showModal && (
          <div className="skills-modal-overlay" onClick={() => setShowModal(false)}>
            <div className="skills-modal" onClick={(e) => e.stopPropagation()}>
              <div className="skills-modal-header">
                <div>
                  <h2>{editingSkill ? "Update Skill" : "Add New Skill"}</h2>
                  <p>Enter your skill details below.</p>
                </div>
                <button onClick={() => setShowModal(false)}><X size={21} /></button>
              </div>

              <form onSubmit={handleSubmit}>
                <label>Skill Name</label>
                <input
                  name="skillName"
                  value={formData.skillName}
                  onChange={handleInputChange}
                  placeholder="e.g. Java, React, Python"
                  required
                />

                <label>Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>

                <label>Proficiency Level</label>
                <select
                  name="proficiency"
                  value={formData.proficiency}
                  onChange={handleInputChange}
                >
                  {proficiencyLevels.map((level) => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>

                {formError && <p className="skills-form-error">{formError}</p>}

                <div className="skills-modal-actions">
                  <button type="button" className="skills-cancel-btn" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="skills-add-btn" disabled={saving}>
                    {saving ? "Saving..." : editingSkill ? "Update Skill" : "Save Skill"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </StudentLayout>
  );
}

export default MySkills;
