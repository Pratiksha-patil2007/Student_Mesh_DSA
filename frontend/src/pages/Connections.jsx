import { useEffect, useMemo, useState } from "react";
import StudentLayout from "../components/StudentLayout";
import {
  Users,
  UserPlus,
  Send,
  Search,
  Check,
  X,
  UserRound,
  RefreshCw,
  Trash2,
  Clock,
  ArrowUpRight,
  UsersRound,
} from "lucide-react";

const API_URL = "http://localhost:5000/api/connections";

function Connections() {
  const [activeTab, setActiveTab] = useState("connections");
  const [connections, setConnections] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getToken = () => sessionStorage.getItem("token");

  const fetchConnectionsData = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        setError("Please log in to view your connections.");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [connectionsRes, incomingRes, sentRes] = await Promise.all([
        fetch(API_URL, { headers }),
        fetch(`${API_URL}/incoming`, { headers }),
        fetch(`${API_URL}/sent`, { headers }),
      ]);

      const connectionsData = await connectionsRes.json();
      const incomingData = await incomingRes.json();
      const sentData = await sentRes.json();

      if (!connectionsRes.ok) {
        throw new Error(connectionsData.message || "Unable to load connections.");
      }

      if (!incomingRes.ok) {
        throw new Error(incomingData.message || "Unable to load incoming requests.");
      }

      if (!sentRes.ok) {
        throw new Error(sentData.message || "Unable to load sent requests.");
      }

      setConnections(connectionsData.connections || []);
      setIncomingRequests(incomingData.requests || []);
      setSentRequests(sentData.requests || []);
    } catch (err) {
      setError(err.message || "Something went wrong while loading connections.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnectionsData();
  }, []);

  const performAction = async (connectionId, action) => {
    try {
      setActionLoading(connectionId);
      setError("");
      setSuccess("");

      const token = getToken();

      let url = "";
      let method = "";

      if (action === "accept") {
        url = `${API_URL}/accept/${connectionId}`;
        method = "PUT";
      } else {
        // The backend distinguishes cancel and reject
        // based on whether the logged-in user sent or received the request.
        url = `${API_URL}/request/${connectionId}`;
        method = "DELETE";
      }

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Action could not be completed.");
      }

      setSuccess(data.message || "Action completed successfully.");
      await fetchConnectionsData();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setActionLoading("");
    }
  };

  const filteredConnections = useMemo(() => {
    return connections.filter((item) =>
      item.student?.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [connections, searchTerm]);

  const filteredIncoming = useMemo(() => {
    return incomingRequests.filter((item) =>
      item.requester?.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [incomingRequests, searchTerm]);

  const filteredSent = useMemo(() => {
    return sentRequests.filter((item) =>
      item.recipient?.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [sentRequests, searchTerm]);

  const getInitials = (name = "Student") => {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");
  };

  const renderStudentAvatar = (student) => {
    if (student?.profilePicture) {
      return (
        <img
          src={student.profilePicture}
          alt={student.fullName || "Student"}
          className="connection-avatar-image"
        />
      );
    }

    return (
      <div className="connection-avatar">
        {getInitials(student?.fullName)}
      </div>
    );
  };

  const renderConnectionCard = (item) => {
    const student = item.student;

    return (
      <div className="connection-card" key={item.connectionId}>
        <div className="connection-card-main">
          {renderStudentAvatar(student)}

          <div className="connection-student-info">
            <h3>{student?.fullName || "Student"}</h3>
            <p>{student?.college || "College not added"}</p>
            <span className="connection-status connected">
              <span className="status-dot"></span>
              Connected
            </span>
          </div>
        </div>

        <button
          className="connection-remove-btn"
          onClick={() => {
            if (window.confirm("Are you sure you want to remove this connection?")) {
              performAction(item.connectionId, "remove");
            }
          }}
          disabled={actionLoading === item.connectionId}
        >
          <Trash2 size={16} />
          Remove
        </button>
      </div>
    );
  };

  const renderIncomingCard = (item) => {
    const student = item.requester;

    return (
      <div className="connection-card request-card" key={item._id}>
        <div className="connection-card-main">
          {renderStudentAvatar(student)}

          <div className="connection-student-info">
            <h3>{student?.fullName || "Student"}</h3>
            <p>{student?.college || "College not added"}</p>
            <span className="connection-status pending">
              <Clock size={13} />
              Wants to connect with you
            </span>
          </div>
        </div>

        <div className="connection-card-actions">
          <button
            className="connection-accept-btn"
            onClick={() => performAction(item._id, "accept")}
            disabled={actionLoading === item._id}
          >
            <Check size={16} />
            Accept
          </button>

          <button
            className="connection-reject-btn"
            onClick={() => performAction(item._id, "reject")}
            disabled={actionLoading === item._id}
          >
            <X size={16} />
            Reject
          </button>
        </div>
      </div>
    );
  };

  const renderSentCard = (item) => {
    const student = item.recipient;

    return (
      <div className="connection-card request-card" key={item._id}>
        <div className="connection-card-main">
          {renderStudentAvatar(student)}

          <div className="connection-student-info">
            <h3>{student?.fullName || "Student"}</h3>
            <p>{student?.college || "College not added"}</p>
            <span className="connection-status pending">
              <Clock size={13} />
              Request pending
            </span>
          </div>
        </div>

        <button
          className="connection-cancel-btn"
          onClick={() => performAction(item._id, "cancel")}
          disabled={actionLoading === item._id}
        >
          <X size={16} />
          Cancel request
        </button>
      </div>
    );
  };

  const renderEmptyState = (icon, title, description) => {
    const Icon = icon;

    return (
      <div className="connections-empty-state">
        <div className="connections-empty-icon">
          <Icon size={30} />
        </div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    );
  };

  return (
    <StudentLayout>
      <div className="connections-page">
        {/* Page Header */}
        <div className="connections-page-header">
          <div>
            <span className="connections-eyebrow">YOUR STUDENT NETWORK</span>
            <h1>Connections</h1>
            <p>
              Build your learning network, connect with students and grow
              together.
            </p>
          </div>

          <button
            className="connections-refresh-btn"
            onClick={fetchConnectionsData}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? "refresh-spinning" : ""} />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="connections-stats-grid">
          <div className="connections-stat-card">
            <div className="connections-stat-icon navy">
              <Users size={21} />
            </div>
            <div>
              <span>Total Connections</span>
              <h2>{connections.length}</h2>
            </div>
          </div>

          <div className="connections-stat-card">
            <div className="connections-stat-icon silver">
              <UserPlus size={21} />
            </div>
            <div>
              <span>Incoming Requests</span>
              <h2>{incomingRequests.length}</h2>
            </div>
          </div>

          <div className="connections-stat-card">
            <div className="connections-stat-icon slate">
              <Send size={21} />
            </div>
            <div>
              <span>Sent Requests</span>
              <h2>{sentRequests.length}</h2>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="connections-content-panel">
          <div className="connections-toolbar">
            <div className="connections-tabs">
              <button
                className={activeTab === "connections" ? "active" : ""}
                onClick={() => {
                  setActiveTab("connections");
                  setSearchTerm("");
                }}
              >
                <UsersRound size={17} />
                My Connections
                <span>{connections.length}</span>
              </button>

              <button
                className={activeTab === "incoming" ? "active" : ""}
                onClick={() => {
                  setActiveTab("incoming");
                  setSearchTerm("");
                }}
              >
                <UserPlus size={17} />
                Received
                <span>{incomingRequests.length}</span>
              </button>

              <button
                className={activeTab === "sent" ? "active" : ""}
                onClick={() => {
                  setActiveTab("sent");
                  setSearchTerm("");
                }}
              >
                <Send size={17} />
                Sent
                <span>{sentRequests.length}</span>
              </button>
            </div>

            <div className="connections-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {success && (
            <div className="connections-alert success-alert">{success}</div>
          )}

          {error && (
            <div className="connections-alert error-alert">{error}</div>
          )}

          {loading ? (
            <div className="connections-loading">
              <div className="connections-loader"></div>
              <p>Loading your student network...</p>
            </div>
          ) : (
            <div className="connections-list">
              {activeTab === "connections" &&
                (filteredConnections.length > 0
                  ? filteredConnections.map(renderConnectionCard)
                  : renderEmptyState(
                      Users,
                      "No connections yet",
                      "Connect with students who share your learning interests."
                    ))}

              {activeTab === "incoming" &&
                (filteredIncoming.length > 0
                  ? filteredIncoming.map(renderIncomingCard)
                  : renderEmptyState(
                      UserPlus,
                      "No incoming requests",
                      "When students send you connection requests, they will appear here."
                    ))}

              {activeTab === "sent" &&
                (filteredSent.length > 0
                  ? filteredSent.map(renderSentCard)
                  : renderEmptyState(
                      Send,
                      "No sent requests",
                      "Requests you send to other students will appear here."
                    ))}
            </div>
          )}
        </div>

        {/* Bottom Tip */}
        <div className="connections-tip">
          <div className="connections-tip-icon">
            <ArrowUpRight size={20} />
          </div>
          <div>
            <h4>Learning is better together</h4>
            <p>
              Find students with complementary skills and build meaningful
              peer-learning connections.
            </p>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}

export default Connections;