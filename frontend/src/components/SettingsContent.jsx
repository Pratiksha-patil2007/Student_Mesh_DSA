
import { useEffect, useState } from "react";
import {
  Settings,
  UserRound,
  Bell,
  ShieldCheck,
  Save,
  RotateCcw,
  Mail,
  Smartphone,
  Users,
  Target,
  CheckCircle,
} from "lucide-react";

function SettingsContent({ role }) {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [appNotifications, setAppNotifications] = useState(true);
  const [connectionNotifications, setConnectionNotifications] = useState(true);
  const [goalNotifications, setGoalNotifications] = useState(true);
  const [profile, setProfile] = useState(null);
  const [saved, setSaved] = useState(false);

  const storageKey = `studentmesh-${role}-settings`;

  useEffect(() => {
    const savedSettings = JSON.parse(
      localStorage.getItem(storageKey) || "{}"
    );

    setEmailNotifications(savedSettings.emailNotifications ?? true);
    setAppNotifications(savedSettings.appNotifications ?? true);
    setConnectionNotifications(savedSettings.connectionNotifications ?? true);
    setGoalNotifications(savedSettings.goalNotifications ?? true);

    const fetchProfile = async () => {
      try {
        const token = sessionStorage.getItem("token");

        const response = await fetch("http://localhost:5000/api/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setProfile(data);
        }
      } catch (error) {
        console.error("Profile loading error:", error);
      }
    };

    fetchProfile();
  }, [storageKey]);

  const saveSettings = () => {
    const settings = {
      emailNotifications,
      appNotifications,
      connectionNotifications,
      goalNotifications,
    };

    localStorage.setItem(storageKey, JSON.stringify(settings));
    setSaved(true);

    setTimeout(() => setSaved(false), 2500);
  };

  const resetSettings = () => {
    setEmailNotifications(true);
    setAppNotifications(true);
    setConnectionNotifications(true);
    setGoalNotifications(true);

    localStorage.removeItem(storageKey);
    setSaved(false);
  };

  const Toggle = ({ checked, onChange }) => (
    <button
      type="button"
      className={`settings-toggle ${checked ? "active" : ""}`}
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
    >
      <span />
    </button>
  );

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <span className="settings-eyebrow">
            {role === "admin" ? "ADMIN PANEL" : "STUDENT PANEL"}
          </span>
          <h1>Settings</h1>
          <p>Manage your account preferences and application settings.</p>
        </div>

        <div className="settings-header-icon">
          <Settings size={28} />
        </div>
      </div>

      <div className="settings-layout">
        <main className="settings-main">

          {/* Account Information */}
          <section className="settings-card">
            <div className="settings-section-heading">
              <div className="settings-icon-box">
                <UserRound size={21} />
              </div>
              <div>
                <h2>Account Information</h2>
                <p>Your registered account details</p>
              </div>
            </div>

            <div className="settings-profile">
              <div className="settings-avatar">
                <UserRound size={30} />
              </div>

              <div>
                <h3>{profile?.fullName || "Your Account"}</h3>
                <p>{profile?.email || "Account email"}</p>
                <span className="settings-role">
                  {role === "admin" ? "Administrator" : "Student"}
                </span>
              </div>
            </div>
          </section>

          {/* Notifications */}
          <section className="settings-card">
            <div className="settings-section-heading">
              <div className="settings-icon-box">
                <Bell size={21} />
              </div>
              <div>
                <h2>Notification Preferences</h2>
                <p>Choose which notifications you want to receive</p>
              </div>
            </div>

            <div className="settings-option">
              <div className="settings-option-info">
                <div className="settings-option-icon">
                  <Mail size={19} />
                </div>
                <div>
                  <h3>Email Notifications</h3>
                  <p>Receive updates through email</p>
                </div>
              </div>
              <Toggle
                checked={emailNotifications}
                onChange={setEmailNotifications}
              />
            </div>

            <div className="settings-option">
              <div className="settings-option-info">
                <div className="settings-option-icon">
                  <Smartphone size={19} />
                </div>
                <div>
                  <h3>App Notifications</h3>
                  <p>Receive notifications inside StudentMesh</p>
                </div>
              </div>
              <Toggle
                checked={appNotifications}
                onChange={setAppNotifications}
              />
            </div>

            <div className="settings-option">
              <div className="settings-option-info">
                <div className="settings-option-icon">
                  <Users size={19} />
                </div>
                <div>
                  <h3>Connection Updates</h3>
                  <p>Get updates about connection requests</p>
                </div>
              </div>
              <Toggle
                checked={connectionNotifications}
                onChange={setConnectionNotifications}
              />
            </div>

            <div className="settings-option">
              <div className="settings-option-info">
                <div className="settings-option-icon">
                  <Target size={19} />
                </div>
                <div>
                  <h3>Learning Goal Updates</h3>
                  <p>Get reminders about your learning goals</p>
                </div>
              </div>
              <Toggle
                checked={goalNotifications}
                onChange={setGoalNotifications}
              />
            </div>
          </section>

          {/* Security */}
          <section className="settings-card">
            <div className="settings-section-heading">
              <div className="settings-icon-box">
                <ShieldCheck size={21} />
              </div>
              <div>
                <h2>Security</h2>
                <p>Account security information</p>
              </div>
            </div>

            <div className="settings-security">
              <ShieldCheck size={22} />
              <div>
                <h3>Password Management</h3>
                <p>Password change functionality will be available soon.</p>
              </div>
              <span>Coming Soon</span>
            </div>
          </section>

          {/* Actions */}
          <div className="settings-actions">
            <button className="settings-reset-btn" onClick={resetSettings}>
              <RotateCcw size={17} />
              Reset Preferences
            </button>

            <button className="settings-save-btn" onClick={saveSettings}>
              {saved ? <CheckCircle size={18} /> : <Save size={18} />}
              {saved ? "Saved Successfully" : "Save Changes"}
            </button>
          </div>
        </main>

        {/* Right Sidebar */}
        <aside className="settings-side">
          <div className="settings-tip-card">
            <div className="settings-tip-icon">
              <Settings size={24} />
            </div>
            <h3>Personalize Your Experience</h3>
            <p>
              Adjust your preferences to make StudentMesh work better for you.
            </p>
          </div>

          <div className="settings-info-card">
            <h3>Account Overview</h3>

            <div>
              <span>Account Type</span>
              <strong>{role === "admin" ? "Admin" : "Student"}</strong>
            </div>

            <div>
              <span>Platform</span>
              <strong>StudentMesh</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default SettingsContent;
