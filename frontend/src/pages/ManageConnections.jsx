
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  CheckCircle,
  Clock,
  Search,
  RefreshCw,
  Trash2,
  Network,
  X,
  GitBranch,
  Play,
  Route,
  Award,
} from "lucide-react";

import AdminLayout from "../components/AdminLayout";
import "../styles/ManageConnections.css";

const API_URL = "http://localhost:5000/api/admin/connections";
const GRAPH_URL = "http://localhost:5000/api/admin/connections/graph";

function ManageConnections() {
  const [connections, setConnections] = useState([]);
  const [graphData, setGraphData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [graphLoading, setGraphLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [startNode, setStartNode] = useState("");
  const [traversalType, setTraversalType] = useState("");

  const token = sessionStorage.getItem("token");

  // FETCH CONNECTIONS
  const fetchConnections = async () => {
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
        throw new Error(data.message || "Failed to fetch connections.");
      }

      setConnections(data.connections || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // FETCH GRAPH DATA
  const fetchGraph = async () => {
    try {
      setGraphLoading(true);
      setError("");

      const response = await fetch(GRAPH_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch graph.");
      }

      setGraphData(data);

      if (!startNode && data.studentNetwork?.length > 0) {
        const connectedStudent = data.studentNetwork.find(
          (student) => student.connections > 0
        );

        setStartNode(
          connectedStudent?._id || data.studentNetwork[0]._id
        );
      }

      setTraversalType("");
    } catch (err) {
      setError(err.message);
    } finally {
      setGraphLoading(false);
    }
  };

  useEffect(() => {
    fetchConnections();
    fetchGraph();
  }, []);

  // RUN BFS OR DFS
  const runTraversal = async (type) => {
    if (!startNode) {
      setError("Please select a starting student.");
      return;
    }

    try {
      setError("");

      const response = await fetch(
        `${GRAPH_URL}?startNode=${encodeURIComponent(startNode)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Traversal failed.");
      }

      setGraphData(data);
      setTraversalType(type);
    } catch (err) {
      setError(err.message);
    }
  };

  // REFRESH BOTH SECTIONS
  const handleRefresh = () => {
    fetchConnections();
    fetchGraph();
  };

  // CONNECTION STATISTICS
  const stats = useMemo(() => {
    return {
      total: connections.length,
      accepted: connections.filter(
        (c) => c.status === "accepted"
      ).length,
      pending: connections.filter(
        (c) => c.status === "pending"
      ).length,
    };
  }, [connections]);

  // FILTER CONNECTIONS
  const filteredConnections = useMemo(() => {
    return connections.filter((connection) => {
      const requester = connection.requester?.fullName || "";
      const recipient = connection.recipient?.fullName || "";
      const email1 = connection.requester?.email || "";
      const email2 = connection.recipient?.email || "";

      const matchesSearch = [requester, recipient, email1, email2]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" || connection.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [connections, search, filter]);

  // DELETE CONNECTION
  const deleteConnection = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to remove this connection?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to remove connection.");
      }

      setConnections((prev) =>
        prev.filter((connection) => connection._id !== id)
      );

      setMessage(data.message);

      // Update graph after deleting an edge
      fetchGraph();
    } catch (err) {
      setError(err.message);
    }
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // GRAPH NODE POSITIONS
  const graphNodes = useMemo(() => {
    const students = graphData?.studentNetwork || [];
    const centerX = 450;
    const centerY = 190;
    const radius = Math.min(135, 45 + students.length * 17);

    return students.map((student, index) => {
      const angle =
        -Math.PI / 2 + (2 * Math.PI * index) / Math.max(students.length, 1);

      return {
        ...student,
        x:
          students.length === 1
            ? centerX
            : centerX + radius * Math.cos(angle),
        y:
          students.length === 1
            ? centerY
            : centerY + radius * Math.sin(angle),
      };
    });
  }, [graphData]);

  const nodePositions = useMemo(() => {
    const positions = {};

    graphNodes.forEach((node) => {
      positions[node._id] = node;
    });

    return positions;
  }, [graphNodes]);

  // DRAW EACH UNDIRECTED EDGE ONLY ONCE
  const graphEdges = useMemo(() => {
    const edges = [];
    const graph = graphData?.graph || {};

    Object.entries(graph).forEach(([source, neighbors]) => {
      neighbors.forEach((target) => {
        if (source < target) {
          edges.push({ source, target });
        }
      });
    });

    return edges;
  }, [graphData]);

  const traversalResults =
    traversalType === "bfs"
      ? graphData?.traversals?.bfs || []
      : traversalType === "dfs"
      ? graphData?.traversals?.dfs || []
      : [];

  const selectedStudent = graphData?.studentNetwork?.find(
    (student) => student._id === startNode
  );

  return (
    <AdminLayout>
      <div className="manage-connections-page">
        {/* PAGE HEADING */}
        <div className="connections-heading">
          <div>
            <h1>Manage Connections</h1>
            <p>Monitor and analyze student connection networks.</p>
          </div>

          <button
            className="connections-refresh-btn"
            onClick={handleRefresh}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="connections-alert error">{error}</div>
        )}

        {message && (
          <div className="connections-alert success">{message}</div>
        )}

        {/* CONNECTION STATISTICS */}
        <div className="connections-stats">
          <div className="connection-stat-card">
            <div className="connection-stat-icon blue">
              <Network size={22} />
            </div>
            <div>
              <span>Total Connections</span>
              <h2>{stats.total}</h2>
            </div>
          </div>

          <div className="connection-stat-card">
            <div className="connection-stat-icon green">
              <CheckCircle size={22} />
            </div>
            <div>
              <span>Accepted</span>
              <h2>{stats.accepted}</h2>
            </div>
          </div>

          <div className="connection-stat-card">
            <div className="connection-stat-icon orange">
              <Clock size={22} />
            </div>
            <div>
              <span>Pending</span>
              <h2>{stats.pending}</h2>
            </div>
          </div>
        </div>

        {/* DSA GRAPH EXPLORER */}
        <div className="graph-explorer-card">
          <div className="graph-explorer-heading">
            <div className="graph-title-icon">
              <GitBranch size={23} />
            </div>

            <div>
              <h2>Student Network Graph</h2>
              <p>
                Explore student relationships using Graph Data Structures
                and Algorithms.
              </p>
            </div>
          </div>

          {graphLoading ? (
            <div className="connections-empty">
              Loading student network...
            </div>
          ) : !graphData ? (
            <div className="connections-empty">
              Unable to load graph data.
            </div>
          ) : (
            <>
              {/* GRAPH SUMMARY */}
              <div className="graph-summary">
                <div>
                  <span>Total Vertices</span>
                  <strong>{graphData.totalStudents}</strong>
                </div>

                <div>
                  <span>Total Edges</span>
                  <strong>{graphData.totalConnections}</strong>
                </div>

                <div>
                  <span>Components</span>
                  <strong>{graphData.totalComponents}</strong>
                </div>

                <div>
                  <span>Representation</span>
                  <strong>Adjacency List</strong>
                </div>
              </div>

              {/* GRAPH VISUALIZATION */}
              <div className="network-visual-wrapper">
                <div className="network-visual-heading">
                  <h3>
                    <Network size={18} />
                    Network Visualization
                  </h3>
                  <span>Students = Vertices | Connections = Edges</span>
                </div>

                <svg
                  className="student-network-svg"
                  viewBox="0 0 900 380"
                  role="img"
                  aria-label="Student connection network graph"
                >
                  {/* EDGES */}
                  {graphEdges.map((edge) => {
                    const source = nodePositions[edge.source];
                    const target = nodePositions[edge.target];

                    if (!source || !target) return null;

                    return (
                      <line
                        key={`${edge.source}-${edge.target}`}
                        x1={source.x}
                        y1={source.y}
                        x2={target.x}
                        y2={target.y}
                        className="network-edge"
                      />
                    );
                  })}

                  {/* NODES */}
                  {graphNodes.map((node) => {
                    const isSelected = node._id === startNode;
                    const isConnected = node.connections > 0;

                    return (
                      <g
                        key={node._id}
                        className="network-node"
                        onClick={() => {
                          setStartNode(node._id);
                          setTraversalType("");
                        }}
                      >
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r="31"
                          className={`network-node-circle ${
                            isSelected ? "selected" : ""
                          } ${isConnected ? "connected" : "isolated"}`}
                        />

                        <text
                          x={node.x}
                          y={node.y + 5}
                          textAnchor="middle"
                          className="network-node-initial"
                        >
                          {node.fullName?.charAt(0)?.toUpperCase() || "?"}
                        </text>

                        <text
                          x={node.x}
                          y={node.y + 51}
                          textAnchor="middle"
                          className="network-node-name"
                        >
                          {node.fullName?.length > 19
                            ? `${node.fullName.slice(0, 17)}...`
                            : node.fullName}
                        </text>

                        <text
                          x={node.x}
                          y={node.y + 68}
                          textAnchor="middle"
                          className="network-node-degree"
                        >
                          Degree: {node.connections}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className="network-legend">
                  <span>
                    <i className="legend-dot connected-dot"></i>
                    Connected student
                  </span>

                  <span>
                    <i className="legend-dot isolated-dot"></i>
                    Isolated student
                  </span>

                  <span>
                    <i className="legend-dot selected-dot"></i>
                    Selected student
                  </span>
                </div>
              </div>

              {/* BFS / DFS CONTROLS */}
              <div className="traversal-controls">
                <div className="traversal-select">
                  <label htmlFor="startStudent">
                    Select Starting Student
                  </label>

                  <select
                    id="startStudent"
                    value={startNode}
                    onChange={(e) => {
                      setStartNode(e.target.value);
                      setTraversalType("");
                    }}
                  >
                    <option value="">Choose a student</option>

                    {graphData.studentNetwork.map((student) => (
                      <option key={student._id} value={student._id}>
                        {student.fullName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="traversal-buttons">
                  <button
                    className="run-bfs-btn"
                    onClick={() => runTraversal("bfs")}
                    disabled={!startNode}
                  >
                    <Play size={16} />
                    Run BFS
                  </button>

                  <button
                    className="run-dfs-btn"
                    onClick={() => runTraversal("dfs")}
                    disabled={!startNode}
                  >
                    <Route size={17} />
                    Run DFS
                  </button>
                </div>
              </div>

              {/* TRAVERSAL RESULTS */}
              {traversalType && (
                <div className="traversal-result">
                  <div className="traversal-result-heading">
                    <div>
                      <h3>
                        {traversalType.toUpperCase()} Traversal Result
                      </h3>
                      <p>
                        Starting from {selectedStudent?.fullName || "selected student"}
                      </p>
                    </div>

                    <span className="traversal-count">
                      {traversalResults.length} visited
                    </span>
                  </div>

                  {traversalResults.length === 0 ? (
                    <p className="no-traversal-result">
                      No students found in this traversal.
                    </p>
                  ) : (
                    <div className="traversal-list">
                      {traversalResults.map((student, index) => (
                        <div
                          className="traversal-item"
                          key={student._id}
                        >
                          <span className="traversal-number">
                            {index + 1}
                          </span>

                          <div>
                            <strong>{student.fullName}</strong>
                            <small>{student.email}</small>
                          </div>

                          {index < traversalResults.length - 1 && (
                            <span className="traversal-arrow">→</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* CONNECTED COMPONENTS */}
              <div className="components-section">
                <div className="components-heading">
                  <h3>
                    <GitBranch size={18} />
                    Connected Components
                  </h3>
                  <span>{graphData.components?.length || 0} groups</span>
                </div>

                <div className="components-grid">
                  {graphData.components?.map((component, index) => (
                    <div className="component-card" key={index}>
                      <strong>Component {index + 1}</strong>

                      <p>
                        {component
                          .map((id) => {
                            const student = graphData.studentNetwork.find(
                              (item) => item._id === id
                            );

                            return student?.fullName || "Unknown";
                          })
                          .join(" • ")}
                      </p>

                      <small>
                        {component.length} student
                        {component.length !== 1 ? "s" : ""}
                      </small>
                    </div>
                  ))}
                </div>
              </div>

              {/* MOST CONNECTED STUDENT */}
              <div className="most-connected-section">
                <div className="most-connected-icon">
                  <Award size={21} />
                </div>

                <div>
                  <span>Most Connected Student</span>

                  {graphData.mostConnectedStudents?.length > 0 ? (
                    graphData.mostConnectedStudents.map((student) => (
                      <strong key={student._id}>
                        {student.fullName} — {student.connections} connections
                      </strong>
                    ))
                  ) : (
                    <strong>No connections available yet</strong>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* EXISTING CONNECTIONS TABLE */}
        <div className="connections-table-card">
          <div className="connections-table-heading">
            <div>
              <h2>Student Connections</h2>
              <p>View all connection requests and their status.</p>
            </div>
          </div>

          <div className="connections-toolbar">
            <div className="connections-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search students or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button onClick={() => setSearch("")}>
                  <X size={16} />
                </button>
              )}
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Connections</option>
              <option value="accepted">Accepted</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          {loading ? (
            <div className="connections-empty">
              Loading connections...
            </div>
          ) : filteredConnections.length === 0 ? (
            <div className="connections-empty">
              <Users size={35} />
              <h3>No connections found</h3>
              <p>Try changing your search or filter.</p>
            </div>
          ) : (
            <div className="connections-table-wrapper">
              <table className="connections-table">
                <thead>
                  <tr>
                    <th>Requester</th>
                    <th>Recipient</th>
                    <th>Status</th>
                    <th>Requested On</th>
                    <th>Accepted On</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredConnections.map((connection) => (
                    <tr key={connection._id}>
                      <td>
                        <div className="connection-student">
                          <div className="connection-avatar">
                            {connection.requester?.fullName
                              ?.charAt(0)
                              .toUpperCase() || "?"}
                          </div>

                          <div>
                            <strong>
                              {connection.requester?.fullName || "Unknown"}
                            </strong>
                            <span>
                              {connection.requester?.email || "—"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="connection-student">
                          <div className="connection-avatar recipient">
                            {connection.recipient?.fullName
                              ?.charAt(0)
                              .toUpperCase() || "?"}
                          </div>

                          <div>
                            <strong>
                              {connection.recipient?.fullName || "Unknown"}
                            </strong>
                            <span>
                              {connection.recipient?.email || "—"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`connection-status ${connection.status}`}
                        >
                          {connection.status}
                        </span>
                      </td>

                      <td>{formatDate(connection.createdAt)}</td>
                      <td>{formatDate(connection.acceptedAt)}</td>

                      <td>
                        <button
                          className="connection-delete-btn"
                          title="Remove connection"
                          onClick={() => deleteConnection(connection._id)}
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

          <div className="connections-table-footer">
            Showing {filteredConnections.length} of {connections.length} connections
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default ManageConnections;
