
import { useEffect, useMemo, useState } from "react";
import StudentLayout from "../components/StudentLayout";
import {
  Target,
  Plus,
  Search,
  BookOpen,
  CheckCircle,
  Clock,
  CircleDashed,
  Pencil,
  Trash2,
  CalendarDays,
  X,
  TrendingUp,
  Filter,
} from "lucide-react";

const API_URL = "http://localhost:5000/api/learning-goals";

const categories = [
  "Programming",
  "Web Development",
  "Database",
  "Data Structures & Algorithms",
  "Artificial Intelligence",
  "Tools & Technologies",
  "Other",
];

const initialForm = {
  title: "",
  description: "",
  category: "Programming",
  targetDate: "",
  progress: 0,
};



function LearningGoals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  });

  // Fetch learning goals
  const fetchGoals = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch learning goals.");
      }

      setGoals(data.goals || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  // Calculate statistics
  const totalGoals = goals.length;
  const completedGoals = goals.filter(
    (goal) => goal.status === "Completed"
  ).length;
  const inProgressGoals = goals.filter(
    (goal) => goal.status === "In Progress"
  ).length;
  const notStartedGoals = goals.filter(
    (goal) => goal.status === "Not Started"
  ).length;

  // Search and filters
  const filteredGoals = useMemo(() => {
    return goals.filter((goal) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        goal.title.toLowerCase().includes(searchText) ||
        goal.description.toLowerCase().includes(searchText);

      const matchesCategory =
        categoryFilter === "All" || goal.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" || goal.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [goals, search, categoryFilter, statusFilter]);

  const hasActiveFilters =
    search.trim() !== "" ||
    categoryFilter !== "All" ||
    statusFilter !== "All";

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("All");
    setStatusFilter("All");
  };

  // Open add goal modal
  const openAddModal = () => {
    setEditingGoal(null);
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  // Open edit goal modal
  const openEditModal = (goal) => {
    setEditingGoal(goal);

    setForm({
      title: goal.title,
      description: goal.description || "",
      category: goal.category,
      targetDate: goal.targetDate
        ? goal.targetDate.slice(0, 10)
        : "",
      progress: goal.progress,
    });

    setError("");
    setShowModal(true);
  };

  // Handle form input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "progress" ? Number(value) : value,
    }));
  };

  // Add or update goal
  const handleSubmit = async (e) => {
    e.preventDefault();
if (
    form.targetDate &&
    form.targetDate < new Date().toLocaleDateString("en-CA")
  ) {
    setError("Target date cannot be in the past.");
    return;
  }
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const url = editingGoal
        ? `${API_URL}/${editingGoal._id}`
        : API_URL;

      const response = await fetch(url, {
        method: editingGoal ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save learning goal.");
      }

      setShowModal(false);
      setSuccess(data.message);
      await fetchGoals();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Delete goal
  const handleDelete = async (goalId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this learning goal?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(`${API_URL}/${goalId}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete learning goal.");
      }

      setSuccess(data.message);
      await fetchGoals();
    } catch (err) {
      setError(err.message);
    }
  };

  const formatDate = (date) => {
    if (!date) return "No target date";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <StudentLayout>
      <div className="learning-goals-page">

        {/* Page Header */}
        <div className="learning-goals-header">
          <div>
            <div className="learning-goals-heading">
              <Target size={27} />
              <h1>Learning Goals</h1>
            </div>

            <p>
              Set your learning targets, track progress, and achieve your goals.
            </p>
          </div>

          <button className="goal-add-btn" onClick={openAddModal}>
            <Plus size={19} />
            Add New Goal
          </button>
        </div>

        {/* Success and Error Messages */}
        {success && (
          <div className="goal-success-message">
            <CheckCircle size={17} />
            {success}
            <button onClick={() => setSuccess("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {error && !showModal && (
          <div className="goal-error-message">
            {error}
            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="goal-stats-grid">
          <div className="goal-stat-card">
            <div className="goal-stat-icon total">
              <BookOpen size={22} />
            </div>
            <div>
              <p>Total Goals</p>
              <h2>{totalGoals}</h2>
            </div>
          </div>

          <div className="goal-stat-card">
            <div className="goal-stat-icon completed">
              <CheckCircle size={22} />
            </div>
            <div>
              <p>Completed</p>
              <h2>{completedGoals}</h2>
            </div>
          </div>

          <div className="goal-stat-card">
            <div className="goal-stat-icon progress">
              <TrendingUp size={22} />
            </div>
            <div>
              <p>In Progress</p>
              <h2>{inProgressGoals}</h2>
            </div>
          </div>

          <div className="goal-stat-card">
            <div className="goal-stat-icon pending">
              <CircleDashed size={22} />
            </div>
            <div>
              <p>Not Started</p>
              <h2>{notStartedGoals}</h2>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="goal-filter-section">
          <div className="goal-search-box">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search your learning goals..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="goal-filter-control">
            <Filter size={17} />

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
          </div>

          <div className="goal-filter-control">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button className="goal-clear-btn" onClick={clearFilters}>
              Clear Filters
            </button>
          )}
        </div>

        {/* Goals List */}
        <div className="goal-list-heading">
          <h2>My Learning Goals</h2>
          <span>
            Showing {filteredGoals.length} of {goals.length} goals
          </span>
        </div>

        {loading ? (
          <div className="goal-message">
            Loading your learning goals...
          </div>
        ) : filteredGoals.length === 0 ? (
          <div className="goal-empty-state">
            <div className="goal-empty-icon">
              <Target size={34} />
            </div>

            <h3>
              {goals.length === 0
                ? "No Learning Goals Yet"
                : "No Matching Goals Found"}
            </h3>

            <p>
              {goals.length === 0
                ? "Start by adding your first learning goal and tracking your progress."
                : "Try changing your search or filters."}
            </p>

            {goals.length === 0 ? (
              <button className="goal-add-btn" onClick={openAddModal}>
                <Plus size={18} />
                Create Your First Goal
              </button>
            ) : (
              <button className="goal-clear-btn" onClick={clearFilters}>
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="goal-cards-grid">
            {filteredGoals.map((goal) => (
              <div className="learning-goal-card" key={goal._id}>

                <div className="goal-card-top">
                  <span className="goal-category">
                    {goal.category}
                  </span>

                  <div className="goal-card-actions">
                    <button
                      title="Edit goal"
                      onClick={() => openEditModal(goal)}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      title="Delete goal"
                      className="goal-delete-action"
                      onClick={() => handleDelete(goal._id)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <h3>{goal.title}</h3>

                <p className="goal-description">
                  {goal.description || "No description added."}
                </p>

                <div className="goal-progress-info">
                  <span>Progress</span>
                  <strong>{goal.progress}%</strong>
                </div>

                <div className="goal-progress-track">
                  <div
                    className="goal-progress-fill"
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>

                <div className="goal-card-bottom">
                  <span
                    className={`goal-status ${goal.status
                      .toLowerCase()
                      .replace(" ", "-")}`}
                  >
                    {goal.status}
                  </span>

                  <span className="goal-date">
                    <CalendarDays size={15} />
                    {formatDate(goal.targetDate)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add / Edit Modal */}
        {showModal && (
          <div
            className="goal-modal-overlay"
            onClick={() => setShowModal(false)}
          >
            <div
              className="goal-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="goal-modal-header">
                <div>
                  <h2>
                    {editingGoal ? "Edit Learning Goal" : "Add Learning Goal"}
                  </h2>
                  <p>
                    Define your target and track your learning journey.
                  </p>
                </div>

                <button
                  className="goal-modal-close"
                  onClick={() => setShowModal(false)}
                >
                  <X size={21} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="goal-form-group">
                  <label>Goal Title *</label>
                  <input
                    type="text"
                    name="title"
                    placeholder="e.g. Learn React.js"
                    value={form.title}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="goal-form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    placeholder="What do you want to learn?"
                    value={form.description}
                    onChange={handleChange}
                    rows="3"
                  />
                </div>

                <div className="goal-form-row">
                  <div className="goal-form-group">
                    <label>Category *</label>
                    <select
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      required
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="goal-form-group">
                    <label>Target Date</label>
                    <input
  type="date"
  name="targetDate"
  min={new Date().toLocaleDateString("en-CA")}
  value={form.targetDate}
  onChange={handleChange}
/>
                  </div>
                </div>

                {editingGoal && (
                  <div className="goal-form-group">
                    <label>
                      Progress: {form.progress}%
                    </label>

                    <input
                      type="range"
                      name="progress"
                      min="0"
                      max="100"
                      step="5"
                      value={form.progress}
                      onChange={handleChange}
                    />
                  </div>
                )}

                {error && (
                  <div className="goal-error-message">
                    {error}
                  </div>
                )}

                <div className="goal-modal-footer">
                  <button
                    type="button"
                    className="goal-cancel-btn"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="goal-save-btn"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingGoal
                      ? "Update Goal"
                      : "Create Goal"}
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

export default LearningGoals;
