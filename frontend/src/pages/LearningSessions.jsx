
import { useEffect, useState } from "react";
import {
  CalendarDays,
  CalendarCheck,
  Clock3,
  Plus,
  Users,
  BookOpen,
  CheckCircle,
  XCircle,
  Trash2,
  RefreshCw,
  LoaderCircle,
  UserRound,
  AlertCircle,
} from "lucide-react";

import StudentLayout from "../components/StudentLayout";
import "../styles/LearningSessions.css";

const API_URL = "http://localhost:5000/api";

function getToken() {
  return sessionStorage.getItem("token");
}

function getUserId() {
  try {
    const token = getToken();
    if (!token) return null;

    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );

    return payload.id;
  } catch {
    return null;
  }
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function LearningSessions() {
  const [sessions, setSessions] = useState([]);
  const [connections, setConnections] = useState([]);
  const [activeTab, setActiveTab] = useState("All Sessions");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    topic: "",
    description: "",
    participantId: "",
    scheduledAt: "",
    durationMinutes: "60",
  });

  const currentUserId = getUserId();

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${getToken()}`,
  });

  const fetchData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [sessionResponse, connectionResponse] = await Promise.all([
        fetch(`${API_URL}/learning-sessions`, {
          headers: getHeaders(),
        }),
        fetch(`${API_URL}/connections`, {
          headers: getHeaders(),
        }),
      ]);

      const sessionData = await sessionResponse.json();
      const connectionData = await connectionResponse.json();

      if (!sessionResponse.ok) {
        throw new Error(
          sessionData.message || "Unable to fetch learning sessions."
        );
      }

      if (!connectionResponse.ok) {
        throw new Error(
          connectionData.message || "Unable to fetch connections."
        );
      }

      setSessions(sessionData.sessions || []);
      setConnections(connectionData.connections || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const closeModal = () => {
    setShowModal(false);
    setFormData({
      topic: "",
      description: "",
      participantId: "",
      scheduledAt: "",
      durationMinutes: "60",
    });
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await fetch(`${API_URL}/learning-sessions`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          ...formData,
          durationMinutes: Number(formData.durationMinutes),
          scheduledAt: new Date(formData.scheduledAt).toISOString(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to schedule session.");
      }

      setSuccess("Learning session scheduled successfully!");
      closeModal();
      await fetchData(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSessionAction = async (sessionId, action, body = {}) => {
    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/learning-sessions/${sessionId}/${action}`,
        {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update session.");
      }

      setSuccess(data.message || "Session updated successfully.");
      await fetchData(true);
    } catch (err) {
      setError(err.message);
    }
  };

  const isOrganizer = (session) =>
    session.organizer?._id === currentUserId;

  const isParticipant = (session) =>
    session.participant?._id === currentUserId;

  const pendingInvitations = sessions.filter(
    (session) =>
      isParticipant(session) &&
      session.responseStatus === "Pending" &&
      session.status === "Scheduled"
  );

  const upcomingSessions = sessions.filter(
    (session) =>
      session.status === "Scheduled" &&
      session.responseStatus === "Accepted" &&
      new Date(session.scheduledAt) >= new Date()
  );

  const pastSessions = sessions.filter(
    (session) =>
      session.status === "Completed" ||
      session.status === "Cancelled" ||
      (session.status === "Scheduled" &&
        new Date(session.scheduledAt) < new Date())
  );

  const filteredSessions = {
    "All Sessions": sessions,
    Upcoming: upcomingSessions,
    Invitations: pendingInvitations,
    Past: pastSessions,
  }[activeTab];

  const getOtherStudent = (session) =>
    isOrganizer(session) ? session.participant : session.organizer;

  const getStatusClass = (session) => {
    if (session.status === "Cancelled") return "cancelled";
    if (session.status === "Completed") return "completed";
    if (session.responseStatus === "Pending") return "pending";
    if (session.responseStatus === "Declined") return "cancelled";
    return "scheduled";
  };

  const getStatusLabel = (session) => {
    if (session.status === "Cancelled") return "Cancelled";
    if (session.status === "Completed") return "Completed";
    if (session.responseStatus === "Pending") return "Invitation Pending";
    if (session.responseStatus === "Declined") return "Declined";
    return "Scheduled";
  };

  const canComplete = (session) => {
    const endTime =
      new Date(session.scheduledAt).getTime() +
      session.durationMinutes * 60000;

    return (
      isOrganizer(session) &&
      session.status === "Scheduled" &&
      session.responseStatus === "Accepted" &&
      Date.now() >= endTime
    );
  };

  return (
    <StudentLayout>
      <div className="learning-sessions-page">
        {/* Header */}
        <div className="sessions-header">
          <div>
            <span className="sessions-eyebrow">
              STUDENT COLLABORATION
            </span>

            <h1>Learning Sessions</h1>

            <p>
              Plan learning sessions and grow together with your connected
              students.
            </p>
          </div>

          <button
            className="schedule-session-btn"
            onClick={() => {
              setError("");
              setSuccess("");
              setShowModal(true);
            }}
          >
            <Plus size={19} />
            Schedule Session
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="sessions-alert error-alert">
            <AlertCircle size={18} />
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        {success && (
          <div className="sessions-alert success-alert">
            <CheckCircle size={18} />
            {success}
            <button onClick={() => setSuccess("")}>×</button>
          </div>
        )}

        {/* Statistics */}
        <div className="sessions-stats-grid">
          <div className="session-stat-card">
            <div className="session-stat-icon purple">
              <CalendarDays size={22} />
            </div>
            <div>
              <span>Total Sessions</span>
              <h2>{sessions.length}</h2>
            </div>
          </div>

          <div className="session-stat-card">
            <div className="session-stat-icon blue">
              <CalendarCheck size={22} />
            </div>
            <div>
              <span>Upcoming</span>
              <h2>{upcomingSessions.length}</h2>
            </div>
          </div>

          <div className="session-stat-card">
            <div className="session-stat-icon orange">
              <Clock3 size={22} />
            </div>
            <div>
              <span>Invitations</span>
              <h2>{pendingInvitations.length}</h2>
            </div>
          </div>

          <div className="session-stat-card">
            <div className="session-stat-icon green">
              <Users size={22} />
            </div>
            <div>
              <span>Connections</span>
              <h2>{connections.length}</h2>
            </div>
          </div>
        </div>

        {/* Session Tabs */}
        <div className="sessions-content-card">
          <div className="sessions-section-header">
            <div>
              <h2>Your Sessions</h2>
              <p>Manage your learning schedule and invitations.</p>
            </div>

            <button
              className="refresh-sessions-btn"
              onClick={() => fetchData(true)}
              disabled={refreshing}
            >
              <RefreshCw
                size={16}
                className={refreshing ? "refresh-spinning" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="sessions-tabs">
            {["All Sessions", "Upcoming", "Invitations", "Past"].map(
              (tab) => (
                <button
                  key={tab}
                  className={activeTab === tab ? "active" : ""}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                  {tab === "Invitations" &&
                    pendingInvitations.length > 0 && (
                      <span className="invitation-count">
                        {pendingInvitations.length}
                      </span>
                    )}
                </button>
              )
            )}
          </div>

          {/* Loading */}
          {loading ? (
            <div className="sessions-loading">
              <LoaderCircle size={32} className="refresh-spinning" />
              <p>Loading your learning sessions...</p>
            </div>
          ) : filteredSessions.length === 0 ? (
            <div className="sessions-empty-state">
              <div className="sessions-empty-icon">
                <CalendarDays size={34} />
              </div>

              <h3>
                {activeTab === "Invitations"
                  ? "No Pending Invitations"
                  : activeTab === "Past"
                  ? "No Past Sessions"
                  : activeTab === "Upcoming"
                  ? "No Upcoming Sessions"
                  : "No Learning Sessions Yet"}
              </h3>

              <p>
                {activeTab === "All Sessions"
                  ? "Schedule a learning session with one of your connected students."
                  : "Your sessions will appear here when available."}
              </p>

              {activeTab === "All Sessions" && (
                <button
                  className="schedule-session-btn"
                  onClick={() => setShowModal(true)}
                >
                  <Plus size={18} />
                  Schedule Your First Session
                </button>
              )}
            </div>
          ) : (
            <div className="sessions-list">
              {filteredSessions.map((session) => {
                const otherStudent = getOtherStudent(session);

                return (
                  <div className="learning-session-card" key={session._id}>
                    <div className="session-card-main">
                      <div className="session-card-icon">
                        <BookOpen size={23} />
                      </div>

                      <div className="session-card-details">
                        <div className="session-title-row">
                          <h3>{session.topic}</h3>

                          <span
                            className={`session-status ${getStatusClass(
                              session
                            )}`}
                          >
                            {getStatusLabel(session)}
                          </span>
                        </div>

                        <p className="session-description">
                          {session.description ||
                            "No description provided."}
                        </p>

                        <div className="session-meta">
                          <span>
                            <CalendarDays size={15} />
                            {formatDate(session.scheduledAt)}
                          </span>

                          <span>
                            <Clock3 size={15} />
                            {formatTime(session.scheduledAt)}
                          </span>

                          <span>
                            <Clock3 size={15} />
                            {session.durationMinutes} min
                          </span>
                        </div>

                        <div className="session-participant">
                          <UserRound size={16} />
                          <span>
                            {isOrganizer(session)
                              ? "Invited student:"
                              : "Organised by:"}
                          </span>
                          <strong>
                            {otherStudent?.fullName || "Student"}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="session-card-actions">
                      {isParticipant(session) &&
                        session.responseStatus === "Pending" &&
                        session.status === "Scheduled" && (
                          <>
                            <button
                              className="accept-session-btn"
                              onClick={() =>
                                handleSessionAction(
                                  session._id,
                                  "respond",
                                  { response: "Accepted" }
                                )
                              }
                            >
                              <CheckCircle size={16} />
                              Accept
                            </button>

                            <button
                              className="decline-session-btn"
                              onClick={() =>
                                handleSessionAction(
                                  session._id,
                                  "respond",
                                  { response: "Declined" }
                                )
                              }
                            >
                              <XCircle size={16} />
                              Decline
                            </button>
                          </>
                        )}

                      {isOrganizer(session) &&
                        session.status === "Scheduled" && (
                          <button
                            className="cancel-session-btn"
                            onClick={() => {
                              if (
                                window.confirm(
                                  "Are you sure you want to cancel this session?"
                                )
                              ) {
                                handleSessionAction(
                                  session._id,
                                  "cancel"
                                );
                              }
                            }}
                          >
                            <Trash2 size={16} />
                            Cancel
                          </button>
                        )}

                      {canComplete(session) && (
                        <button
                          className="accept-session-btn"
                          onClick={() =>
                            handleSessionAction(
                              session._id,
                              "complete"
                            )
                          }
                        >
                          <CheckCircle size={16} />
                          Complete
                        </button>
                      )}

                      {isOrganizer(session) &&
                        session.responseStatus === "Pending" &&
                        session.status === "Scheduled" && (
                          <span className="waiting-response">
                            Waiting for response
                          </span>
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Schedule Session Modal */}
        {showModal && (
          <div
            className="session-modal-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <div className="session-modal">
              <div className="session-modal-header">
                <div>
                  <h2>Schedule Learning Session</h2>
                  <p>Invite one of your connected students.</p>
                </div>

                <button
                  className="session-modal-close"
                  onClick={closeModal}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleCreateSession}>
                <div className="session-form-group">
                  <label>Session Topic *</label>
                  <input
                    type="text"
                    name="topic"
                    placeholder="e.g. Data Structures Practice"
                    value={formData.topic}
                    onChange={handleInputChange}
                    required
                    maxLength={100}
                  />
                </div>

                <div className="session-form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    placeholder="What will you learn or discuss?"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    maxLength={500}
                  />
                </div>

                <div className="session-form-group">
                  <label>Invite Connected Student *</label>
                  <select
                    name="participantId"
                    value={formData.participantId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select a connected student</option>

                    {connections.map((connection) => (
                      <option
                        key={connection.student._id}
                        value={connection.student._id}
                      >
                        {connection.student.fullName}
                        {connection.student.college
                          ? ` - ${connection.student.college}`
                          : ""}
                      </option>
                    ))}
                  </select>

                  {connections.length === 0 && (
                    <small>
                      You don't have any accepted connections yet. Connect
                      with students before scheduling a session.
                    </small>
                  )}
                </div>

                <div className="session-form-row">
                  <div className="session-form-group">
                    <label>Date and Time *</label>
                    <input
                      type="datetime-local"
                      name="scheduledAt"
                      value={formData.scheduledAt}
                      onChange={handleInputChange}
                      min={new Date(Date.now() + 60000)
                        .toISOString()
                        .slice(0, 16)}
                      required
                    />
                  </div>

                  <div className="session-form-group">
                    <label>Duration *</label>
                    <select
                      name="durationMinutes"
                      value={formData.durationMinutes}
                      onChange={handleInputChange}
                    >
                      <option value="15">15 minutes</option>
                      <option value="30">30 minutes</option>
                      <option value="45">45 minutes</option>
                      <option value="60">1 hour</option>
                      <option value="90">1.5 hours</option>
                      <option value="120">2 hours</option>
                      <option value="180">3 hours</option>
                      <option value="240">4 hours</option>
                    </select>
                  </div>
                </div>

                <div className="session-modal-actions">
                  <button
                    type="button"
                    className="session-modal-cancel"
                    onClick={closeModal}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="schedule-session-btn"
                    disabled={
                      submitting || connections.length === 0
                    }
                  >
                    {submitting ? (
                      <>
                        <LoaderCircle
                          size={17}
                          className="refresh-spinning"
                        />
                        Scheduling...
                      </>
                    ) : (
                      <>
                        <CalendarCheck size={17} />
                        Schedule Session
                      </>
                    )}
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

export default LearningSessions;
