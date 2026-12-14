import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  API_BASE,
  formatJoinDate,
  formatShortDate,
  getUserInitial,
  isValidUsername,
} from "../utils/userUtils";

function ProfilePage() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const [username, setUsername] = useState(user?.username || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [profilePicture, setProfilePicture] = useState(null);
  const [removePicture, setRemovePicture] = useState(false);
  const [preview, setPreview] = useState(user?.profilePicture || "");
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!token || !storedUser) {
      navigate("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await fetch(`${API_BASE}/users/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }
        if (response.ok) {
          const data = await response.json();
          if (data.user) {
            setUser(data.user);
            setUsername(data.user.username || "");
            setBio(data.user.bio || "");
            setPreview(data.user.profilePicture || "");
            localStorage.setItem("user", JSON.stringify(data.user));
          }
        }
      } catch (err) {
        console.error("Failed to refresh profile:", err);
      }
    };

    fetchProfile();
  }, [navigate, token]);

  const initials = getUserInitial(user?.username);
  const changeStatus = user?.usernameChangeStatus;
  const canChangeUsername = changeStatus ? changeStatus.canChange : false;
  const changesRemaining = changeStatus?.changesRemaining ?? 3;
  const maxChanges = changeStatus?.maxChanges ?? 3;

  const getUsernameHint = () => {
    if (!changeStatus) {
      return "Usernames can be changed once every month (up to 3 times).";
    }
    if (changeStatus.reason === "limit_reached") {
      return "0 of 3 username changes remaining — limit reached.";
    }
    if (changeStatus.reason === "cooldown") {
      return `${changesRemaining} of ${maxChanges} changes remaining • Locked until ${formatShortDate(
        changeStatus.nextAllowedAt
      )} (1-month cooldown).`;
    }
    return `${changesRemaining} of ${maxChanges} changes remaining • Eligible to change now.`;
  };

  const handleBack = () => {
    navigate("/dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleSaveChanges = async () => {
    setStatusMessage({ type: "", text: "" });
    const trimmedUsername = username.trim();
    const isChangingUsername = trimmedUsername !== (user?.username || "");

    if (isChangingUsername && !isValidUsername(trimmedUsername)) {
      setStatusMessage({
        type: "error",
        text: "Username must be 3–24 characters using letters, numbers, underscores, or hyphens.",
      });
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();

      if (isChangingUsername) {
        formData.append("username", trimmedUsername);
      }
      formData.append("bio", bio);

      if (profilePicture) {
        formData.append("profilePicture", profilePicture);
      } else if (removePicture) {
        formData.append("removeProfilePicture", "true");
      }

      const response = await fetch(`${API_BASE}/users/profile`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile");
      }

      setUser(data.user);
      setUsername(data.user.username);
      setBio(data.user.bio || "");
      setPreview(data.user.profilePicture || "");
      setProfilePicture(null);
      setRemovePicture(false);
      localStorage.setItem("user", JSON.stringify(data.user));

      setStatusMessage({
        type: "success",
        text: "Profile updated successfully!",
      });
    } catch (error) {
      console.error(error);
      setStatusMessage({
        type: "error",
        text: error.message || "Failed to update profile",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-overlay">
        <div className="profile-card">
          <div className="profile-top">
            <div>
              <p className="profile-tag">
                Anonymous NIT Silchar Profile • Member since{" "}
                {formatJoinDate(user?.createdAt)}
              </p>
              <h1>@{user?.username || "student"}</h1>
              <p className="profile-username">
                Only your username, join date, profile picture, and about
                section are visible to other members.
              </p>
            </div>

            <div className="profile-avatar-container">
              {preview ? (
                <img
                  src={preview}
                  alt="Profile"
                  className="profile-avatar-image"
                />
              ) : (
                <div className="profile-avatar">{initials}</div>
              )}

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (!file) return;

                  setRemovePicture(false);
                  setProfilePicture(file);
                  setPreview(URL.createObjectURL(file));
                }}
              />

              {preview && (
                <button
                  type="button"
                  className="remove-avatar-btn"
                  onClick={() => {
                    setProfilePicture(null);
                    setPreview("");
                    setRemovePicture(true);
                  }}
                >
                  Remove photo
                </button>
              )}
            </div>
          </div>

          <div className="profile-info-grid">
            <div className="profile-info-box">
              <span>Anonymous Username</span>

              <input
                className="profile-input"
                value={username}
                disabled={!canChangeUsername}
                maxLength={24}
                onChange={(e) => setUsername(e.target.value)}
              />
              <p className="profile-field-hint">{getUsernameHint()}</p>
            </div>

            <div className="profile-info-box">
              <span>College Email (Private)</span>
              <p>{user?.email || "Not available"}</p>
              <p className="profile-field-hint">
                Verified NIT Silchar account. Never shown to other members.
              </p>
            </div>

            <div className="profile-info-box full-width">
              <span>About ({bio.length}/300)</span>

              <textarea
                className="profile-textarea"
                rows={4}
                maxLength={300}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write a short anonymous bio (interests, hobbies, year, random thoughts)..."
              />
            </div>
          </div>

          {statusMessage.text && (
            <p
              className={
                statusMessage.type === "error"
                  ? "profile-status-error"
                  : "profile-status-success"
              }
            >
              {statusMessage.text}
            </p>
          )}

          <div className="profile-actions">
            <button className="post-action-btn" onClick={handleBack}>
              Back to dashboard
            </button>
            <button
              className="create-post-btn"
              onClick={handleSaveChanges}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              className="logout-btn profile-logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;