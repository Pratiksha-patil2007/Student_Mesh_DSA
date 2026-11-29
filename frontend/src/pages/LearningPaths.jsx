
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  BookOpen,
  Clock,
  Target,
  LoaderCircle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  PlayCircle,
  CircleCheck,
} from "lucide-react";

import StudentLayout from "../components/StudentLayout";

function LearningPaths() {
  const navigate = useNavigate();

  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedGoal, setSelectedGoal] = useState(null);
  const [learningPath, setLearningPath] = useState(null);

  const [pathLoading, setPathLoading] = useState(false);
  const [pathError, setPathError] = useState("");
  const [completingTopic, setCompletingTopic] = useState("");

  const token = sessionStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // Fetch learning goals
  const fetchGoals = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/learning-goals",
        { headers }
      );

      setGoals(response.data.goals || []);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to load learning goals."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  // Generate or retrieve a learning path
  const handleOpenPath = async (goal) => {
    setSelectedGoal(goal);
    setLearningPath(null);
    setPathError("");
    setPathLoading(true);

    try {
      const response = await axios.get(
        `http://localhost:5000/api/learning-paths/${goal._id}`,
        { headers }
      );

      setLearningPath(response.data.path);
    } catch (error) {
      setPathError(
        error.response?.data?.message ||
          "Failed to load learning path."
      );
    } finally {
      setPathLoading(false);
    }
  };

  // Complete a topic
  const handleCompleteTopic = async (topicId) => {
    if (!selectedGoal) return;

    setCompletingTopic(topicId);
    setPathError("");

    try {
      await axios.put(
        `http://localhost:5000/api/learning-paths/${selectedGoal._id}/topics/${topicId}/complete`,
        {},
        { headers }
      );

      // Refresh the learning path
      const response = await axios.get(
        `http://localhost:5000/api/learning-paths/${selectedGoal._id}`,
        { headers }
      );

      setLearningPath(response.data.path);

      // Refresh learning goals
      const goalsResponse = await axios.get(
        "http://localhost:5000/api/learning-goals",
        { headers }
      );

      setGoals(goalsResponse.data.goals || []);
    } catch (error) {
      setPathError(
        error.response?.data?.message ||
          "Failed to complete topic."
      );
    } finally {
      setCompletingTopic("");
    }
  };

  // Open topic details
  const handleStudyTopic = (topicId) => {
    if (!selectedGoal) return;

    navigate(
      `/learning-paths/${selectedGoal._id}/topics/${topicId}`
    );
  };

  // Return to goals
  const handleBack = () => {
    setSelectedGoal(null);
    setLearningPath(null);
    setPathError("");
  };

  return (
    <StudentLayout>
      <div className="learning-paths-page">

        {!selectedGoal ? (
          <>
            <div className="learning-paths-header">
              <div>
                <h1>Learning Paths</h1>
                <p>
                  Follow structured learning paths and achieve
                  your learning goals step by step.
                </p>
              </div>

              <div className="learning-paths-header-icon">
                <BookOpen size={28} />
              </div>
            </div>

            {loading ? (
              <div className="learning-path-loading">
                <LoaderCircle className="spin" size={28} />
                <p>Loading your learning goals...</p>
              </div>
            ) : error ? (
              <div className="learning-path-error">
                {error}
              </div>
            ) : goals.length === 0 ? (
              <div className="learning-path-empty">
                <Target size={40} />
                <h3>No learning goals found</h3>
                <p>Create a learning goal to get started.</p>
              </div>
            ) : (
              <>
                <div className="learning-path-summary">

                  <div className="learning-summary-card">
                    <BookOpen size={22} />
                    <div>
                      <h3>{goals.length}</h3>
                      <p>Total Learning Goals</p>
                    </div>
                  </div>

                  <div className="learning-summary-card">
                    <Target size={22} />
                    <div>
                      <h3>
                        {
                          goals.filter(
                            (goal) =>
                              goal.status === "Completed"
                          ).length
                        }
                      </h3>
                      <p>Completed Goals</p>
                    </div>
                  </div>

                  <div className="learning-summary-card">
                    <Clock size={22} />
                    <div>
                      <h3>
                        {
                          goals.filter(
                            (goal) =>
                              goal.status === "In Progress"
                          ).length
                        }
                      </h3>
                      <p>Goals In Progress</p>
                    </div>
                  </div>

                </div>

                <div className="learning-goals-section">
                  <div className="learning-section-heading">
                    <h2>Your Learning Goals</h2>
                    <span>{goals.length} goals</span>
                  </div>

                  <div className="learning-goals-grid">
                    {goals.map((goal) => (
                      <div
                        className="learning-goal-card"
                        key={goal._id}
                      >
                        <div className="learning-goal-card-top">
                          <span>{goal.category}</span>

                          <span
                            className={`learning-goal-status ${
                              goal.status === "Completed"
                                ? "completed"
                                : goal.status === "In Progress"
                                ? "in-progress"
                                : "not-started"
                            }`}
                          >
                            {goal.status}
                          </span>
                        </div>

                        <h3>{goal.title}</h3>

                        <p className="learning-goal-description">
                          {goal.description ||
                            "Follow your learning journey and improve your skills."}
                        </p>

                        <div className="learning-goal-progress">
                          <div>
                            <span>Progress</span>
                            <strong>{goal.progress}%</strong>
                          </div>

                          <div className="learning-progress-track">
                            <div
                              className="learning-progress-fill"
                              style={{
                                width: `${goal.progress}%`,
                              }}
                            />
                          </div>
                        </div>

                        <div className="learning-goal-footer">
                          <span>
                            <Clock size={15} />
                            {goal.targetDate
                              ? new Date(
                                  goal.targetDate
                                ).toLocaleDateString()
                              : "No target date"}
                          </span>
                        </div>

                        <button
                          className="view-learning-path-btn"
                          onClick={() => handleOpenPath(goal)}
                        >
                          <BookOpen size={17} />
                          View Learning Path
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <button
              className="learning-back-btn"
              onClick={handleBack}
            >
              <ArrowLeft size={18} />
              Back to Learning Goals
            </button>

            <div className="learning-detail-header">
              <div>
                <span>{selectedGoal.category}</span>
                <h1>{selectedGoal.title}</h1>
                <p>{selectedGoal.description}</p>
              </div>

              <BookOpen size={34} />
            </div>

            {pathLoading ? (
              <div className="learning-path-loading">
                <LoaderCircle className="spin" size={28} />
                <p>Generating your learning path...</p>
              </div>
            ) : pathError && !learningPath ? (
              <div className="learning-path-error">
                {pathError}
              </div>
            ) : learningPath ? (
              <>
                <div className="learning-detail-progress">
                  <div>
                    <div>
                      <h3>Overall Progress</h3>
                      <strong>
                        {learningPath.overallProgress}%
                      </strong>
                    </div>

                    <div className="learning-progress-track">
                      <div
                        className="learning-progress-fill"
                        style={{
                          width: `${learningPath.overallProgress}%`,
                        }}
                      />
                    </div>

                    <p>
                      {
                        learningPath.topics.filter(
                          (item) => item.status === "Completed"
                        ).length
                      }{" "}
                      of {learningPath.totalTopics} topics completed
                    </p>
                  </div>
                </div>

                {pathError && (
                  <div className="learning-path-error">
                    {pathError}
                  </div>
                )}

                <div className="learning-topics-section">
                  <h2>Your Learning Roadmap</h2>

                  <div className="learning-topics-list">
                    {learningPath.topics.map((item) => {
                      const topic = item.topic;

                      return (
                        <div
                          className={`learning-topic-card ${item.status
                            .toLowerCase()
                            .replace(" ", "-")}`}
                          key={item._id}
                        >
                          <div className="learning-topic-number">
                            {item.status === "Completed" ? (
                              <CheckCircle2 size={22} />
                            ) : item.status === "Locked" ? (
                              <Lock size={20} />
                            ) : (
                              <span>{item.order}</span>
                            )}
                          </div>

                          <div className="learning-topic-info">
                            <div className="learning-topic-title-row">
                              <h3>{topic.title}</h3>

                              <span
                                className={`learning-topic-status ${item.status
                                  .toLowerCase()
                                  .replace(" ", "-")}`}
                              >
                                {item.status}
                              </span>
                            </div>

                            <p>{topic.description}</p>

                            <span className="learning-topic-hours">
                              <Clock size={14} />
                              {topic.estimatedHours} hours
                            </span>
                          </div>

                          <div className="learning-topic-action">

                            {/* Study button for unlocked topics */}
                            {item.status !== "Locked" && (
                              <button
                                className="study-topic-btn"
                                onClick={() =>
                                  handleStudyTopic(topic._id)
                                }
                              >
                                <BookOpen size={17} />
                                Study
                              </button>
                            )}

                            {/* Topic completion */}
                            {item.status === "Completed" ? (
                              <CircleCheck
                                size={23}
                                color="#16a34a"
                              />
                            ) : item.status === "Available" ||
                              item.status === "In Progress" ? (
                              <button
                                onClick={() =>
                                  handleCompleteTopic(topic._id)
                                }
                                disabled={completingTopic !== ""}
                              >
                                {completingTopic === topic._id ? (
                                  <LoaderCircle
                                    size={17}
                                    className="spin"
                                  />
                                ) : (
                                  <PlayCircle size={17} />
                                )}

                                Complete
                              </button>
                            ) : (
                              <Lock size={19} />
                            )}

                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : null}
          </>
        )}

      </div>
    </StudentLayout>
  );
}

export default LearningPaths;
