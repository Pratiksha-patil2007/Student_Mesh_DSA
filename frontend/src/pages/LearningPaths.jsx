
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import StudentLayout from "../components/StudentLayout";

const API_URL = "http://localhost:5000/api";

function LearningPaths() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("created");
  const [createdPaths, setCreatedPaths] = useState([]);
  const [assignedPaths, setAssignedPaths] = useState([]);
  const [connections, setConnections] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);

  const [formData, setFormData] = useState({
    learnerId: "",
    title: "",
    subject: "",
    description: "",
  });

  const getToken = () => sessionStorage.getItem("token");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        setError("Please log in again to continue.");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [createdRes, assignedRes, connectionsRes] =
        await Promise.all([
          fetch(`${API_URL}/learning-paths/created`, { headers }),
          fetch(`${API_URL}/learning-paths/assigned`, { headers }),
          fetch(`${API_URL}/connections`, { headers }),
        ]);

      const createdData = await createdRes.json();
      const assignedData = await assignedRes.json();
      const connectionsData = await connectionsRes.json();

      if (!createdRes.ok) {
        throw new Error(createdData.message || "Could not load created paths.");
      }

      if (!assignedRes.ok) {
        throw new Error(assignedData.message || "Could not load assigned paths.");
      }

      if (!connectionsRes.ok) {
        throw new Error(connectionsData.message || "Could not load connections.");
      }

      setCreatedPaths(createdData.learningPaths || []);
      setAssignedPaths(assignedData.learningPaths || []);
      setConnections(connectionsData.connections || []);
    } catch (err) {
      setError(err.message || "Something went wrong while loading Learning Paths.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreatePath = async (e) => {
    e.preventDefault();

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      const response = await fetch(`${API_URL}/learning-paths`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create learning path.");
      }

      setSuccess("Learning Path created and assigned successfully!");

      setFormData({
        learnerId: "",
        title: "",
        subject: "",
        description: "",
      });

      setShowForm(false);
      setActiveTab("created");

      await fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const currentPaths =
    activeTab === "created" ? createdPaths : assignedPaths;

  const openPath = (pathId) => {
    navigate(`/learning-paths/${pathId}`);
  };

  return (
    <StudentLayout>
      <div className="peer-path-page">
        <div className="peer-path-header">
          <div>
            <h1>Learning Paths</h1>
            <p>
              Share your knowledge, guide your connections, and learn together.
            </p>
          </div>

          <button
            className="peer-path-create-btn"
            onClick={() => {
              setShowForm(!showForm);
              setError("");
              setSuccess("");
            }}
          >
            {showForm ? "Close Form" : "+ Create Learning Path"}
          </button>
        </div>

        {success && (
          <div className="peer-path-success">{success}</div>
        )}

        {error && (
          <div className="peer-path-error">{error}</div>
        )}

        {showForm && (
          <div className="peer-path-form-card">
            <h2>Create a Learning Path</h2>
            <p>Choose an accepted connection and create a learning journey for them.</p>

            <form onSubmit={handleCreatePath}>
              <div className="peer-path-form-group">
                <label>Assign to connection *</label>
                <select
                  name="learnerId"
                  value={formData.learnerId}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select a student</option>
                  {connections.map((connection) => (
                    <option
                      key={connection.student._id}
                      value={connection.student._id}
                    >
                      {connection.student.fullName}
                    </option>
                  ))}
                </select>

                {connections.length === 0 && (
                  <small>
                    You need an accepted connection before assigning a path.
                  </small>
                )}
              </div>

              <div className="peer-path-form-group">
                <label>Learning Path Title *</label>
                <input
                  type="text"
                  name="title"
                  placeholder="Example: Full Stack Web Development"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="peer-path-form-group">
                <label>Subject / Skill *</label>
                <input
                  type="text"
                  name="subject"
                  placeholder="Example: Web Development"
                  value={formData.subject}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="peer-path-form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  placeholder="Describe what the learner will learn..."
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="4"
                />
              </div>

              <button
                type="submit"
                className="peer-path-submit-btn"
                disabled={creating || connections.length === 0}
              >
                {creating ? "Creating..." : "Create Learning Path"}
              </button>
            </form>
          </div>
        )}

        <div className="peer-path-tabs">
          <button
            className={activeTab === "created" ? "active" : ""}
            onClick={() => setActiveTab("created")}
          >
            My Created Paths ({createdPaths.length})
          </button>

          <button
            className={activeTab === "assigned" ? "active" : ""}
            onClick={() => setActiveTab("assigned")}
          >
            My Learning Paths ({assignedPaths.length})
          </button>
        </div>

        {loading ? (
          <div className="peer-path-message">Loading Learning Paths...</div>
        ) : currentPaths.length === 0 ? (
          <div className="peer-path-empty">
            <h3>
              {activeTab === "created"
                ? "No Learning Paths Created Yet"
                : "No Learning Paths Assigned Yet"}
            </h3>

            <p>
              {activeTab === "created"
                ? "Create a learning path and share your knowledge with a connection."
                : "When a connection assigns a learning path to you, it will appear here."}
            </p>
          </div>
        ) : (
          <div className="peer-path-grid">
            {currentPaths.map((path) => {
              const progress = Number(path.progress || 0);
              const learnerName =
                path.learner?.fullName || "Student";
              const creatorName =
                path.creator?.fullName || "Student";

              return (
                <div className="peer-path-card" key={path._id}>
                  <div className="peer-path-card-top">
                    <span className="peer-path-subject">
                      {path.subject}
                    </span>

                    <span className={`peer-path-status ${path.status?.toLowerCase()}`}>
                      {path.status || "Active"}
                    </span>
                  </div>

                  <h2>{path.title}</h2>

                  <p className="peer-path-description">
                    {path.description || "No description provided."}
                  </p>

                  <div className="peer-path-person">
                    {activeTab === "created" ? (
                      <>Assigned to: <strong>{learnerName}</strong></>
                    ) : (
                      <>Created by: <strong>{creatorName}</strong></>
                    )}
                  </div>

                  <div className="peer-path-progress-info">
                    <span>Progress</span>
                    <strong>{progress}%</strong>
                  </div>

                  <div className="peer-path-progress-track">
                    <div
                      className="peer-path-progress-fill"
                      style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                    />
                  </div>

                  <div className="peer-path-topic-count">
                    {path.completedTopics || 0} of {path.totalTopics || 0} topics completed
                  </div>

                  <button
                    className="peer-path-view-btn"
                    onClick={() => openPath(path._id)}
                  >
                    View Learning Path →
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}

export default LearningPaths;
