
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  Search,
  RefreshCw,
  Eye,
  Ban,
  CheckCircle,
  X,
} from "lucide-react";

import AdminLayout from "../components/AdminLayout";
import "../styles/ManageStudents.css";

const API_URL = "http://localhost:5000/api/admin/students";

function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("token");

  const fetchStudents = async () => {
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
        throw new Error(data.message || "Failed to fetch students.");
      }

      setStudents(data.students || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };


const viewStudent = async (student) => {
  try {
    setError("");

    const response = await fetch(`${API_URL}/${student._id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch student details.");
    }

    setSelectedStudent(data.student);
  } catch (err) {
    setError(err.message);
  }
};


  useEffect(() => {
    fetchStudents();
    
  }, []);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesSearch =
        student.fullName.toLowerCase().includes(search.toLowerCase()) ||
        student.email.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" || student.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [students, search, filter]);

  const activeCount = students.filter(
    (student) => student.status === "active"
  ).length;

  const blockedCount = students.filter(
    (student) => student.status === "blocked"
  ).length;

  const updateStatus = async (student) => {
    const newStatus =
      student.status === "active" ? "blocked" : "active";

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus === "blocked" ? "block" : "unblock"
      } ${student.fullName}?`
    );

    if (!confirmed) return;

    try {
      setMessage("");
      setError("");

      const response = await fetch(
        `${API_URL}/${student._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed.");
      }

      setStudents((previous) =>
        previous.map((item) =>
          item._id === student._id ? data.student : item
        )
      );

      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AdminLayout>
      <div className="manage-students-page">
        <div className="manage-students-header">
          <div>
            <span className="admin-page-eyebrow">
              STUDENT MANAGEMENT
            </span>
            <h1>Manage Students</h1>
            <p>View, monitor and manage registered students.</p>
          </div>

          <button
            className="admin-refresh-btn"
            onClick={fetchStudents}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {message && (
          <div className="admin-success-message">
            <CheckCircle size={18} />
            {message}
            <button onClick={() => setMessage("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {error && (
          <div className="admin-error-message">
            {error}
            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        <div className="student-stats-grid">
          <div className="student-stat-card">
            <div className="student-stat-icon total">
              <Users size={22} />
            </div>
            <div>
              <p>Total Students</p>
              <h2>{students.length}</h2>
            </div>
          </div>

          <div className="student-stat-card">
            <div className="student-stat-icon active">
              <UserCheck size={22} />
            </div>
            <div>
              <p>Active Students</p>
              <h2>{activeCount}</h2>
            </div>
          </div>

          <div className="student-stat-card">
            <div className="student-stat-icon blocked">
              <UserX size={22} />
            </div>
            <div>
              <p>Blocked Students</p>
              <h2>{blockedCount}</h2>
            </div>
          </div>
        </div>

        <div className="students-table-container">
          <div className="students-table-header">
            <div>
              <h2>Registered Students</h2>
              <p>Manage all student accounts on StudentMesh.</p>
            </div>

            <div className="student-table-controls">
              <div className="student-search-box">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All Students</option>
                <option value="active">Active</option>
                <option value="blocked">Blocked</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="students-loading">
              <RefreshCw className="spin" size={25} />
              <p>Loading students...</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="students-empty">
              <Users size={35} />
              <h3>No students found</h3>
              <p>Try changing your search or filter.</p>
            </div>
          ) : (
            <div className="students-table-scroll">
              <table className="students-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>College</th>
                    <th>Skills</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student._id}>
                      <td>
                        <div className="student-profile-cell">
                          <div className="student-avatar">
                            {student.profilePicture ? (
                              <img
                                src={student.profilePicture}
                                alt={student.fullName}
                              />
                            ) : (
                              student.fullName.charAt(0).toUpperCase()
                            )}
                          </div>

                          <div>
                            <strong>{student.fullName}</strong>
                            <span>{student.email}</span>
                          </div>
                        </div>
                      </td>

                      <td>{student.college || "Not provided"}</td>

                      <td>
                        <div className="student-skills">
                          {student.knownSkills?.length
                            ? student.knownSkills.slice(0, 2).join(", ")
                            : "Not added"}
                        </div>
                      </td>

                      <td>
                        {new Date(student.createdAt).toLocaleDateString()}
                      </td>

                      <td>
                        <span
                          className={`student-status ${
                            student.status === "active"
                              ? "status-active"
                              : "status-blocked"
                          }`}
                        >
                          {student.status}
                        </span>
                      </td>

                      <td>
                        <div className="student-action-buttons">
                          <button
                            className="student-view-btn"
                            title="View details"
onClick={() => viewStudent(student)}                          >
                            <Eye size={17} />
                          </button>

                          <button
                            className={
                              student.status === "active"
                                ? "student-block-btn"
                                : "student-unblock-btn"
                            }
                            title={
                              student.status === "active"
                                ? "Block student"
                                : "Unblock student"
                            }
                            onClick={() => updateStatus(student)}
                          >
                            {student.status === "active" ? (
                              <Ban size={17} />
                            ) : (
                              <CheckCircle size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selectedStudent && (
          <div
            className="student-modal-overlay"
            onClick={() => setSelectedStudent(null)}
          >
            <div
              className="student-details-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="student-modal-header">
                <div>
                  <h2>Student Details</h2>
                  <p>Registered student information</p>
                </div>

                <button onClick={() => setSelectedStudent(null)}>
                  <X size={20} />
                </button>
              </div>

              <div className="student-modal-profile">
                <div className="student-modal-avatar">
                  {selectedStudent.profilePicture ? (
                    <img
                      src={selectedStudent.profilePicture}
                      alt={selectedStudent.fullName}
                    />
                  ) : (
                    selectedStudent.fullName.charAt(0).toUpperCase()
                  )}
                </div>

                <h3>{selectedStudent.fullName}</h3>
                <p>{selectedStudent.email}</p>
              </div>

              <div className="student-details-list">
                <div>
                  <span>College</span>
                  <strong>
                    {selectedStudent.college || "Not provided"}
                  </strong>
                </div>

                <div>
                  <span>Account Status</span>
                  <strong>{selectedStudent.status}</strong>
                </div>

                <div>
                  <span>Registered On</span>
                  <strong>
                    {new Date(
                      selectedStudent.createdAt
                    ).toLocaleDateString()}
                  </strong>
                </div>

                <div>
                  <span>Known Skills</span>
                  <strong>
                    {selectedStudent.knownSkills?.length
                      ? selectedStudent.knownSkills.join(", ")
                      : "Not added"}
                  </strong>
                </div>

                <div>
                  <span>Learning Goals</span>
                  <strong>
                    {selectedStudent.learningGoals?.length
                      ? selectedStudent.learningGoals.join(", ")
                      : "Not added"}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default ManageStudents;
