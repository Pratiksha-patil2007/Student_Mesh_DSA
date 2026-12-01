
import { useEffect, useState } from "react";
import "../styles/MyProfile.css";
import {
  UserRound,
  Mail,
  Phone,
  GraduationCap,
  MapPin,
  Pencil,
  Save,
  X,
  Camera,
  BookOpen,
  CalendarDays,
  FileText,
  LoaderCircle,
  Sparkles,
} from "lucide-react";

import StudentLayout from "../components/StudentLayout";
import "../styles/MyProfile.css";

const API_URL = "http://localhost:5000/api/profile";

function MyProfile() {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
const [skillsCount, setSkillsCount] = useState(0);
  const token = sessionStorage.getItem("token");
  const [goalsCount, setGoalsCount] = useState(0);

  const fetchProfile = async () => {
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
        throw new Error(data.message || "Unable to load profile.");
      }

      setProfile(data.user);
      setFormData({
        fullName: data.user.fullName || "",
        phone: data.user.phone || "",
        college: data.user.college || "",
        department: data.user.department || "",
        course: data.user.course || "",
        academicYear: data.user.academicYear || "",
        bio: data.user.bio || "",
        location: data.user.location || "",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
const fetchSkillsCount = async () => {
  try {
    const token = sessionStorage.getItem("token");

    const response = await fetch("http://localhost:5000/api/skills", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch skills.");
    }

    setSkillsCount(data.skills?.length || 0);
  } catch (error) {
    console.error("Error fetching skills count:", error);
  }
};
const fetchGoalsCount = async () => {
  try {
    const token = sessionStorage.getItem("token");

    const response = await fetch(
      "http://localhost:5000/api/learning-goals",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch learning goals.");
    }

    setGoalsCount(data.goals?.length || 0);
  } catch (error) {
    console.error("Error fetching learning goals count:", error);
  }
};
  useEffect(() => {
    fetchProfile();
    fetchSkillsCount(); 
    fetchGoalsCount();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEdit = () => {
    setSuccess("");
    setError("");
    setEditing(true);
  };

  const handleCancel = () => {
    setFormData({
      fullName: profile.fullName || "",
      phone: profile.phone || "",
      college: profile.college || "",
      department: profile.department || "",
      course: profile.course || "",
      academicYear: profile.academicYear || "",
      bio: profile.bio || "",
      location: profile.location || "",
    });

    setEditing(false);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update profile.");
      }

      setProfile(data.user);
      setEditing(false);
      setSuccess("Your profile has been updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <StudentLayout>
        <div className="profile-message">
          <LoaderCircle className="profile-loader" size={30} />
          <p>Loading your profile...</p>
        </div>
      </StudentLayout>
    );
  }

  if (!profile) {
    return (
      <StudentLayout>
        <div className="profile-message profile-error">
          <p>{error || "Unable to load profile."}</p>
          <button onClick={fetchProfile}>Try Again</button>
        </div>
      </StudentLayout>
    );
  }

  const initials = profile.fullName
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const displayField = (value) => value || "Not added yet";

  return (
    <StudentLayout>
      <div className="my-profile-page">

        <div className="profile-page-heading">
          <div>
            <span className="profile-eyebrow">
              <Sparkles size={15} /> YOUR PERSONAL SPACE
            </span>
            <h1>My Profile</h1>
            <p>Manage your personal information and academic details.</p>
          </div>

          {!editing && (
            <button className="profile-edit-btn" onClick={handleEdit}>
              <Pencil size={17} />
              Edit Profile
            </button>
          )}
        </div>

        {error && <div className="profile-alert profile-alert-error">{error}</div>}
        {success && <div className="profile-alert profile-alert-success">{success}</div>}

        <div className="profile-header-card">
          <div className="profile-avatar">
            {profile.profilePicture ? (
              <img src={profile.profilePicture} alt="Profile" />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <div className="profile-header-info">
            <h2>{profile.fullName}</h2>
            <p>
              <Mail size={15} />
              {profile.email}
            </p>
            <span className="profile-role-badge">Student</span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="profile-section-card">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <UserRound size={20} />
              </div>
              <div>
                <h2>Personal Information</h2>
                <p>Your basic personal details</p>
              </div>
            </div>

            <div className="profile-fields-grid">

              <div className="profile-field">
                <label>Full Name</label>
                {editing ? (
                  <input
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                ) : (
                  <p>{displayField(profile.fullName)}</p>
                )}
              </div>

              <div className="profile-field">
                <label>Email Address</label>
                <p>{profile.email}</p>
                <small>Email cannot be changed here.</small>
              </div>

              <div className="profile-field">
                <label>Phone Number</label>
                {editing ? (
                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                  />
                ) : (
                  <p>
                    <Phone size={15} />
                    {displayField(profile.phone)}
                  </p>
                )}
              </div>

              <div className="profile-field">
                <label>Location</label>
                {editing ? (
                  <input
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Enter your location"
                  />
                ) : (
                  <p>
                    <MapPin size={15} />
                    {displayField(profile.location)}
                  </p>
                )}
              </div>

            </div>
          </div>

          <div className="profile-section-card">
            <div className="profile-section-heading">
              <div className="profile-section-icon academic">
                <GraduationCap size={21} />
              </div>
              <div>
                <h2>Academic Information</h2>
                <p>Your educational background</p>
              </div>
            </div>

            <div className="profile-fields-grid">

              <div className="profile-field">
                <label>College</label>
                {editing ? (
                  <input
                    name="college"
                    value={formData.college}
                    onChange={handleChange}
                    placeholder="Enter college name"
                  />
                ) : (
                  <p>{displayField(profile.college)}</p>
                )}
              </div>

              <div className="profile-field">
                <label>Department</label>
                {editing ? (
                  <input
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    placeholder="Enter department"
                  />
                ) : (
                  <p>{displayField(profile.department)}</p>
                )}
              </div>

              <div className="profile-field">
                <label>Course</label>
                {editing ? (
                  <input
                    name="course"
                    value={formData.course}
                    onChange={handleChange}
                    placeholder="e.g. B.Tech"
                  />
                ) : (
                  <p>{displayField(profile.course)}</p>
                )}
              </div>

              <div className="profile-field">
                <label>Academic Year</label>
                {editing ? (
                  <select
                    name="academicYear"
                    value={formData.academicYear}
                    onChange={handleChange}
                  >
                    <option value="">Select academic year</option>
                    <option value="First Year">First Year</option>
                    <option value="Second Year">Second Year</option>
                    <option value="Third Year">Third Year</option>
                    <option value="Final Year">Final Year</option>
                  </select>
                ) : (
                  <p>
                    <CalendarDays size={15} />
                    {displayField(profile.academicYear)}
                  </p>
                )}
              </div>

            </div>
          </div>

          <div className="profile-section-card">
            <div className="profile-section-heading">
              <div className="profile-section-icon about">
                <FileText size={20} />
              </div>
              <div>
                <h2>About Me</h2>
                <p>Introduce yourself to the StudentMesh community</p>
              </div>
            </div>

            <div className="profile-field">
              <label>Bio</label>
              {editing ? (
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Write something about yourself..."
                  rows={4}
                />
              ) : (
                <p className="profile-bio">
                  {displayField(profile.bio)}
                </p>
              )}
            </div>
          </div>

          <div className="profile-section-card">
            <div className="profile-section-heading">
              <div className="profile-section-icon skills">
                <BookOpen size={20} />
              </div>
              <div>
                <h2>My Learning Overview</h2>
                <p>Your current skills and learning goals</p>
              </div>
            </div>

            <div className="profile-overview-grid">
              <div className="profile-overview-item">
                <span>Known Skills</span>
                <h3>{skillsCount}</h3>
                <small>Skills added to your profile</small>
              </div>

              <div className="profile-overview-item">
                <span>Learning Goals</span>
                <h3>{goalsCount}</h3>
                <small>Goals in your profile</small>
              </div>
            </div>
          </div>

          {editing && (
            <div className="profile-form-actions">
              <button
                type="button"
                className="profile-cancel-btn"
                onClick={handleCancel}
                disabled={saving}
              >
                <X size={17} /> Cancel
              </button>

              <button
                type="submit"
                className="profile-save-btn"
                disabled={saving}
              >
                {saving ? (
                  <LoaderCircle className="profile-loader" size={17} />
                ) : (
                  <Save size={17} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}

        </form>
      </div>
    </StudentLayout>
  );
}

export default MyProfile;
