import { useEffect, useState } from "react";
import { API_BASE, formatJoinDate, getUserInitial } from "../utils/userUtils";

function UserProfileModal({ userPreview, token, onClose }) {
  const [profile, setProfile] = useState(userPreview);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const userId = userPreview?._id || userPreview?.id;
    if (!userId) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchUserProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE}/users/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Could not load member profile");
        }

        if (!cancelled) {
          setProfile(data.user);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load member profile");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchUserProfile();

    return () => {
      cancelled = true;
    };
  }, [userPreview, token]);

  const username = profile?.username || "anonymous";
  const initial = getUserInitial(username);

  return (
    <div
      className="modal-backdrop user-profile-backdrop"
      onClick={onClose}
    >
      <div
        className="user-profile-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-top">
          <span className="user-profile-badge">Anonymous NITS Member</span>
          <button className="modal-close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="user-profile-header">
          {profile?.profilePicture ? (
            <img
              src={profile.profilePicture}
              alt={`@${username}`}
              className="user-profile-avatar-img"
            />
          ) : (
            <div className="user-profile-avatar-fallback">{initial}</div>
          )}

          <div>
            <h2>@{username}</h2>
            <p className="user-profile-joined">
              Joined {formatJoinDate(profile?.createdAt)}
            </p>
          </div>
        </div>

        <div className="user-profile-about-box">
          <span>About</span>
          {loading ? (
            <p className="user-profile-muted">Loading profile...</p>
          ) : error ? (
            <p className="auth-error">{error}</p>
          ) : (
            <p className={profile?.bio ? "" : "user-profile-muted"}>
              {profile?.bio || "This member hasn't written an about section yet."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserProfileModal;
