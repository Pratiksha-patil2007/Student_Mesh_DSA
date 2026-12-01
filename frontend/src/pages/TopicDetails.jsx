
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import StudentLayout from "../components/StudentLayout";

const API_URL = "http://localhost:5000/api";

const initialForm = {
  title: "",
  description: "",
  prerequisites: [],
  resources: [],
};

function TopicDetails() {
  const { pathId, topicId } = useParams();
  const navigate = useNavigate();

  const [learningPath, setLearningPath] = useState(null);
  const [topics, setTopics] = useState([]);
  const [progress, setProgress] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingTopicId, setEditingTopicId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const token = sessionStorage.getItem("token");

  const currentUser = JSON.parse(
    sessionStorage.getItem("user") || "{}"
  );

  const isCreator =
    String(learningPath?.creator?._id || learningPath?.creator?.id) ===
    String(currentUser?.id);

  const selectedTopic = topics.find(
    (topic) => topic._id === topicId
  );

  const completedTopics = (progress?.completedTopics || []).map(
    (item) => String(item?._id || item)
  );

  const isLearnerStarted = completedTopics.length > 0;

  const canManageTopics = isCreator && !isLearnerStarted;

  const completedCount = completedTopics.length;
  const totalTopics = topics.length;

  const percentage =
    progress?.percentage ??
    (totalTopics > 0
      ? Math.round((completedCount / totalTopics) * 100)
      : 0);

  const requestHeaders = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  // ==========================================
  // FETCH LEARNING PATH
  // ==========================================

  const fetchPathDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/learning-paths/${pathId}`,
        {
          headers: requestHeaders,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load learning path.");
      }

      setLearningPath(data.learningPath);
      setTopics(data.topics || []);
      setProgress(data.progress || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPathDetails();
  }, [pathId]);

  // ==========================================
  // FORM HANDLING
  // ==========================================

  const openAddForm = () => {
    setEditingTopicId(null);
    setForm(initialForm);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const openEditForm = (topic) => {
    setEditingTopicId(topic._id);

    setForm({
      title: topic.title || "",
      description: topic.description || "",
      prerequisites: (topic.prerequisites || []).map(
        (item) => String(item?._id || item)
      ),
      resources: (topic.resources || []).map((resource) => ({
        title: resource.title || "",
        url: resource.url || "",
        type: resource.type || "Article",
      })),
    });

    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingTopicId(null);
    setForm(initialForm);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const togglePrerequisite = (id) => {
    setForm((previous) => {
      const exists = previous.prerequisites.includes(id);

      return {
        ...previous,
        prerequisites: exists
          ? previous.prerequisites.filter((item) => item !== id)
          : [...previous.prerequisites, id],
      };
    });
  };

  const addResource = () => {
    setForm((previous) => ({
      ...previous,
      resources: [
        ...previous.resources,
        {
          title: "",
          url: "",
          type: "Article",
        },
      ],
    }));
  };

  const updateResource = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      resources: previous.resources.map((resource, i) =>
        i === index
          ? { ...resource, [field]: value }
          : resource
      ),
    }));
  };

  const removeResource = (index) => {
    setForm((previous) => ({
      ...previous,
      resources: previous.resources.filter(
        (_, i) => i !== index
      ),
    }));
  };

  // ==========================================
  // ADD / UPDATE TOPIC
  // ==========================================

  const handleSaveTopic = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      setError("Please enter a topic title.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const resources = form.resources.filter(
        (resource) =>
          resource.title.trim() && resource.url.trim()
      );

      const body = {
        title: form.title.trim(),
        description: form.description.trim(),
        prerequisites: form.prerequisites,
        resources,
      };

      const isEditing = Boolean(editingTopicId);

      const url = isEditing
        ? `${API_URL}/learning-paths/${pathId}/topics/${editingTopicId}`
        : `${API_URL}/learning-paths/${pathId}/topics`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: requestHeaders,
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save topic.");
      }

      closeForm();
      setSuccess(data.message || "Topic saved successfully.");

      await fetchPathDetails();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // DELETE TOPIC
  // ==========================================

  const handleDeleteTopic = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this topic?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/learning-paths/${pathId}/topics/${id}`,
        {
          method: "DELETE",
          headers: requestHeaders,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete topic.");
      }

      setSuccess(data.message || "Topic deleted successfully.");

      if (topicId === id) {
        navigate(`/learning-paths/${pathId}`);
      }

      await fetchPathDetails();
    } catch (err) {
      setError(err.message);
    }
  };
const handleDeleteLearningPath = async () => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this entire Learning Path? All topics and learner progress will also be deleted. This action cannot be undone."
  );

  if (!confirmed) return;

  try {
    setError("");
    setSuccess("");

    const response = await fetch(
      `${API_URL}/learning-paths/${pathId}`,
      {
        method: "DELETE",
        headers: requestHeaders,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to delete learning path.");
    }

    navigate("/learning-paths");
  } catch (err) {
    setError(err.message);
  }
};
  // ==========================================
  // MARK TOPIC COMPLETE
  // ==========================================

  const handleCompleteTopic = async (id) => {
    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/learning-paths/${pathId}/topics/${id}/complete`,
        {
          method: "PUT",
          headers: requestHeaders,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to complete topic.");
      }

      setSuccess(data.message || "Topic completed successfully.");

      await fetchPathDetails();
    } catch (err) {
      setError(err.message);
    }
  };

  // ==========================================
  // LOADING / ERROR
  // ==========================================

  if (loading) {
    return (
      <StudentLayout>
        <div style={styles.container}>
          Loading learning path...
        </div>
      </StudentLayout>
    );
  }

  if (!learningPath) {
    return (
      <StudentLayout>
        <div style={styles.container}>
          <p style={styles.error}>
            {error || "Learning path not found."}
          </p>
          <button
            style={styles.secondaryButton}
            onClick={() => navigate("/learning-paths")}
          >
            Back to Learning Paths
          </button>
        </div>
      </StudentLayout>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <StudentLayout>
      <div style={styles.container}>
        <button
          style={styles.backButton}
          onClick={() => navigate("/learning-paths")}
        >
          ← Back to Learning Paths
        </button>

       <div
  style={{
    ...styles.header,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "20px",
    flexWrap: "wrap",
  }}
>
  <div style={{ flex: 1 }}>
    <span style={styles.subject}>
      {learningPath.subject}
    </span>

    <h1 style={styles.heading}>
      {learningPath.title}
    </h1>

    <p style={styles.description}>
      {learningPath.description || "No description provided."}
    </p>

    <p style={styles.meta}>
      Created by:{" "}
      <strong>
        {learningPath.creator?.fullName || "Student"}
      </strong>
    </p>

    <p style={styles.meta}>
      Assigned to:{" "}
      <strong>
        {learningPath.learner?.fullName || "Student"}
      </strong>
    </p>
  </div>

  {isCreator && (
    <button
      style={{
        ...styles.deleteButton,
        whiteSpace: "nowrap",
        height: "fit-content",
      }}
      onClick={handleDeleteLearningPath}
    >
      Delete Learning Path
    </button>
  )}
</div>

        {/* PROGRESS */}

        <div style={styles.progressCard}>
          <div style={styles.progressHeader}>
            <strong>Learning Progress</strong>
            <strong>{percentage}%</strong>
          </div>

          <div style={styles.progressTrack}>
            <div
              style={{
                ...styles.progressFill,
                width: `${percentage}%`,
              }}
            />
          </div>

          <p style={styles.meta}>
            {completedCount} of {totalTopics} topics completed
          </p>
        </div>

        {/* NOTIFICATIONS */}

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        {success && (
          <div style={styles.success}>
            {success}
          </div>
        )}

        {/* CREATOR MANAGEMENT */}

        {isCreator && (
          <div style={styles.managementHeader}>
            <div>
              <h2 style={styles.sectionHeading}>
                Manage Topics
              </h2>

              {canManageTopics ? (
                <p style={styles.meta}>
                  You can add, edit and delete topics before the learner starts.
                </p>
              ) : (
                <p style={styles.warning}>
                  Topic structure is locked because the learner has started.
                </p>
              )}
            </div>

                       {canManageTopics && (
              <button
                style={styles.primaryButton}
                onClick={openAddForm}
              >
                + Add Topic
              </button>
            )}
          </div>
        )}

        {/* ADD / EDIT FORM */}

        {showForm && canManageTopics && (
          <form
            onSubmit={handleSaveTopic}
            style={styles.formCard}
          >
            <h2 style={styles.sectionHeading}>
              {editingTopicId ? "Edit Topic" : "Add New Topic"}
            </h2>

            <label style={styles.label}>Topic Title *</label>
            <input
              style={styles.input}
              name="title"
              value={form.title}
              onChange={handleFormChange}
              placeholder="e.g. HTML Fundamentals"
              required
            />

            <label style={styles.label}>Description</label>
            <textarea
              style={styles.textarea}
              name="description"
              value={form.description}
              onChange={handleFormChange}
              placeholder="Explain what the learner will study..."
              rows={3}
            />

            <label style={styles.label}>
              Prerequisites
            </label>

            <p style={styles.helper}>
              Select topics that the learner must complete first.
            </p>

            {topics.filter(
              (topic) => topic._id !== editingTopicId
            ).length === 0 ? (
              <p style={styles.meta}>
                No other topics available.
              </p>
            ) : (
              <div style={styles.prerequisiteBox}>
                {topics
                  .filter((topic) => topic._id !== editingTopicId)
                  .map((topic) => (
                    <label
                      key={topic._id}
                      style={styles.checkboxLabel}
                    >
                      <input
                        type="checkbox"
                        checked={form.prerequisites.includes(topic._id)}
                        onChange={() => togglePrerequisite(topic._id)}
                      />
                      {topic.title}
                    </label>
                  ))}
              </div>
            )}

            <div style={styles.resourceHeader}>
              <div>
                <label style={styles.label}>
                  Learning Resources
                </label>
                <p style={styles.helper}>
                  Add videos, articles, PDFs or other useful links.
                </p>
              </div>

              <button
                type="button"
                style={styles.secondaryButton}
                onClick={addResource}
              >
                + Add Resource
              </button>
            </div>

            {form.resources.map((resource, index) => (
              <div key={index} style={styles.resourceBox}>
                <input
                  style={styles.input}
                  placeholder="Resource title"
                  value={resource.title}
                  onChange={(e) =>
                    updateResource(index, "title", e.target.value)
                  }
                />

                <input
                  style={styles.input}
                  placeholder="Resource URL"
                  type="url"
                  value={resource.url}
                  onChange={(e) =>
                    updateResource(index, "url", e.target.value)
                  }
                />

                <select
                  style={styles.input}
                  value={resource.type}
                  onChange={(e) =>
                    updateResource(index, "type", e.target.value)
                  }
                >
                  <option value="Article">Article</option>
                  <option value="Video">Video</option>
                  <option value="PDF">PDF</option>
                  <option value="Other">Other</option>
                </select>

                <button
                  type="button"
                  style={styles.deleteButton}
                  onClick={() => removeResource(index)}
                >
                  Remove Resource
                </button>
              </div>
            ))}

            <div style={styles.formActions}>
              <button
                type="submit"
                style={styles.primaryButton}
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingTopicId
                    ? "Save Changes"
                    : "Add Topic"}
              </button>

              <button
                type="button"
                style={styles.secondaryButton}
                onClick={closeForm}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* TOPIC LIST */}

        <div style={styles.topicSection}>
          <h2 style={styles.sectionHeading}>
            Learning Topics ({totalTopics})
          </h2>

          {topics.length === 0 ? (
            <div style={styles.emptyCard}>
              <h3>No topics added yet</h3>
              <p>
                {isCreator
                  ? "Start building this learning path by adding your first topic."
                  : "The creator has not added any topics yet."}
              </p>
            </div>
          ) : (
            topics.map((topic, index) => {
              const isCompleted = completedTopics.includes(
                String(topic._id)
              );

const isUnlocked = topic.isUnlocked === true;
              return (
                <div key={topic._id} style={styles.topicCard}>
                  <div style={styles.topicNumber}>
                    {index + 1}
                  </div>

                  <div style={styles.topicContent}>
                    <h3 style={styles.topicTitle}>
                      {topic.title}
                    </h3>

                    <p style={styles.topicDescription}>
                      {topic.description || "No description provided."}
                    </p>

                    {!isCreator && (
  <span
    style={{
      ...styles.status,
      ...(isCompleted
        ? styles.completedStatus
        : isUnlocked
          ? styles.unlockedStatus
          : styles.lockedStatus),
    }}
  >
    {isCompleted
      ? "Completed"
      : isUnlocked
        ? "Unlocked"
        : "Locked"}
  </span>
)}

                    <div style={styles.topicActions}>
                      <button
                        style={styles.secondaryButton}
                        onClick={() =>
                          navigate(
                            `/learning-paths/${pathId}/topics/${topic._id}`
                          )
                        }
                      >
                        {isCompleted ? "Review" : "View Topic"}
                      </button>

                      {canManageTopics && (
                        <>
                          <button
                            style={styles.editButton}
                            disabled={!canManageTopics}
                            onClick={() => openEditForm(topic)}
                          >
                            Edit
                          </button>

                          <button
                            style={styles.deleteButton}
                            disabled={!canManageTopics}
                            onClick={() => handleDeleteTopic(topic._id)}
                          >
                            Delete
                          </button>
                        </>
                      )}

                      {!isCreator && !isCompleted && isUnlocked && (
                        <button
                          style={styles.primaryButton}
                          onClick={() => handleCompleteTopic(topic._id)}
                        >
                          Mark Complete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* SELECTED TOPIC DETAILS */}

        {selectedTopic && (
          <div style={styles.detailCard}>
            <button
              style={styles.backButton}
              onClick={() => navigate(`/learning-paths/${pathId}`)}
            >
              ← Back to all topics
            </button>

            <h2 style={styles.sectionHeading}>
              {selectedTopic.title}
            </h2>

            <p style={styles.description}>
              {selectedTopic.description || "No description provided."}
            </p>

            <h3 style={styles.resourceTitle}>
              Learning Resources
            </h3>

            {(selectedTopic.resources || []).length === 0 ? (
              <p style={styles.meta}>
                No resources added for this topic.
              </p>
            ) : (
              selectedTopic.resources.map((resource, index) => (
                <div key={index} style={styles.resourceLink}>
                  <div>
                    <strong>{resource.title}</strong>
                    <p style={styles.meta}>{resource.type}</p>
                  </div>

                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open Resource ↗
                  </a>
                </div>
              ))
            )}

            {!isCreator &&
              !completedTopics.includes(String(selectedTopic._id)) &&
selectedTopic.isUnlocked && (
                  <button
                  style={styles.primaryButton}
                  onClick={() => handleCompleteTopic(selectedTopic._id)}
                >
                  Mark Topic Complete
                </button>
              )}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}

// ==========================================
// BASIC STYLES
// ==========================================

const styles = {
  container: {
    padding: "28px",
    maxWidth: "1100px",
    margin: "0 auto",
    color: "#263238",
  },

  header: {
    background: "#ffffff",
    padding: "25px",
    borderRadius: "14px",
    marginBottom: "20px",
    border: "1px solid #e8e8e8",
  },

  subject: {
    color: "#f47b20",
    fontWeight: "600",
    fontSize: "14px",
  },

  heading: {
    fontSize: "28px",
    margin: "10px 0",
  },

  description: {
    color: "#64748b",
    lineHeight: 1.6,
  },

  meta: {
    color: "#64748b",
    fontSize: "13px",
    margin: "8px 0",
  },

  backButton: {
    border: "none",
    background: "transparent",
    color: "#f47b20",
    cursor: "pointer",
    padding: "8px 0",
    marginBottom: "15px",
    fontWeight: "600",
  },

  progressCard: {
    background: "#ffffff",
    padding: "22px",
    borderRadius: "14px",
    marginBottom: "25px",
    border: "1px solid #e8e8e8",
  },

  progressHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "12px",
  },

  progressTrack: {
    height: "9px",
    background: "#eeeeee",
    borderRadius: "20px",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    background: "#22a06b",
    borderRadius: "20px",
    transition: "width 0.3s",
  },

  managementHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
    margin: "25px 0 15px",
  },

  sectionHeading: {
    fontSize: "21px",
    margin: "12px 0",
  },

  primaryButton: {
    background: "#f47b20",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    padding: "10px 16px",
    cursor: "pointer",
    fontWeight: "600",
  },

  secondaryButton: {
    background: "#ffffff",
    color: "#374151",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    padding: "9px 14px",
    cursor: "pointer",
  },

  editButton: {
    background: "#fff7ed",
    color: "#c65d0b",
    border: "1px solid #fed7aa",
    borderRadius: "8px",
    padding: "9px 14px",
    cursor: "pointer",
  },

  deleteButton: {
    background: "#fff1f2",
    color: "#be123c",
    border: "1px solid #fecdd3",
    borderRadius: "8px",
    padding: "9px 14px",
    cursor: "pointer",
  },

  formCard: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "14px",
    padding: "24px",
    marginBottom: "25px",
  },

  label: {
    display: "block",
    fontWeight: "600",
    margin: "18px 0 8px",
    fontSize: "14px",
  },

  input: {
    width: "100%",
    padding: "11px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    marginBottom: "10px",
    boxSizing: "border-box",
    background: "#ffffff",
  },

  textarea: {
    width: "100%",
    padding: "11px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    resize: "vertical",
    boxSizing: "border-box",
    fontFamily: "inherit",
  },

  helper: {
    color: "#64748b",
    fontSize: "13px",
    margin: "5px 0 12px",
  },

  prerequisiteBox: {
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "12px",
    display: "grid",
    gap: "10px",
  },

  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    fontSize: "14px",
  },

  resourceHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "15px",
  },

  resourceBox: {
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "14px",
    marginTop: "12px",
  },

  formActions: {
    display: "flex",
    gap: "10px",
    marginTop: "20px",
    flexWrap: "wrap",
  },

  topicSection: {
    marginTop: "25px",
  },

  topicCard: {
    display: "flex",
    gap: "16px",
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "14px",
  },

  topicNumber: {
    width: "34px",
    height: "34px",
    minWidth: "34px",
    borderRadius: "50%",
    background: "#fff1e6",
    color: "#f47b20",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
  },

  topicContent: {
    flex: 1,
    minWidth: 0,
  },

  topicTitle: {
    margin: "2px 0 8px",
    fontSize: "17px",
  },

  topicDescription: {
    color: "#64748b",
    fontSize: "14px",
    lineHeight: 1.5,
  },

  status: {
    display: "inline-block",
    padding: "5px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    margin: "8px 0",
  },

  completedStatus: {
    background: "#dcfce7",
    color: "#166534",
  },

  unlockedStatus: {
    background: "#dbeafe",
    color: "#1d4ed8",
  },

  lockedStatus: {
    background: "#f1f5f9",
    color: "#64748b",
  },

  topicActions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "9px",
    marginTop: "12px",
  },

  emptyCard: {
    background: "#ffffff",
    padding: "30px",
    textAlign: "center",
    borderRadius: "12px",
    border: "1px solid #e5e7eb",
  },

  detailCard: {
    background: "#ffffff",
    padding: "24px",
    borderRadius: "14px",
    border: "1px solid #e5e7eb",
    marginTop: "25px",
  },

  resourceTitle: {
    marginTop: "25px",
  },

  resourceLink: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    padding: "14px",
    border: "1px solid #e5e7eb",
    borderRadius: "9px",
    marginBottom: "10px",
    flexWrap: "wrap",
  },

  error: {
    background: "#fff1f2",
    color: "#be123c",
    padding: "12px",
    borderRadius: "8px",
    margin: "15px 0",
  },

  success: {
    background: "#dcfce7",
    color: "#166534",
    padding: "12px",
    borderRadius: "8px",
    margin: "15px 0",
  },

  warning: {
    color: "#b45309",
    fontSize: "13px",
  },
};

export default TopicDetails;
