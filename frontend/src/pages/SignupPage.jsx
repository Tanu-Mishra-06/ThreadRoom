import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useState } from "react";
import { registerUser } from "../services/authService";
import {
  generateAnonymousUsername,
  isNitsEmail,
  isValidUsername,
} from "../utils/userUtils";

function SignupPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleGenerateUsername = () => {
    setFormData((prev) => ({
      ...prev,
      username: generateAnonymousUsername(),
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setProfilePicture(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedUsername = formData.username.trim();
    const trimmedEmail = formData.email.trim().toLowerCase();

    if (!trimmedUsername || !trimmedEmail || !formData.password) {
      setError("Please fill in your username, college email, and password.");
      return;
    }

    if (!isNitsEmail(trimmedEmail)) {
      setError(
        "Only official NIT Silchar college emails (@nits.ac.in) are allowed."
      );
      return;
    }

    if (!isValidUsername(trimmedUsername)) {
      setError(
        "Username must be 3–24 characters using letters, numbers, underscores, or hyphens."
      );
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    try {
      setSubmitting(true);
      const payload = new FormData();
      payload.append("username", trimmedUsername);
      payload.append("email", trimmedEmail);
      payload.append("password", formData.password);
      if (profilePicture) {
        payload.append("profilePicture", profilePicture);
      }

      const data = await registerUser(payload);

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="auth-page">
        <div className="auth-card">
          <h2>Create your ThreadRoom account</h2>
          <p className="auth-subtext">
            Verify with your NIT Silchar college email. Your email is strictly
            private — only your anonymous username is ever visible.
          </p>

          <form className="auth-form" onSubmit={handleSignup}>
            <div className="username-input-row">
              <input
                type="text"
                name="username"
                placeholder="Anonymous Username"
                value={formData.username}
                onChange={handleChange}
                maxLength={24}
              />
              <button
                type="button"
                className="generate-username-btn"
                onClick={handleGenerateUsername}
              >
                Random
              </button>
            </div>
            <p className="auth-field-hint">
              Don&apos;t use your real name. You can change your username once
              a month (up to 3 times total).
            </p>

            <input
              type="email"
              name="email"
              placeholder="College Email (e.g. name@cse.nits.ac.in)"
              value={formData.email}
              onChange={handleChange}
            />

            <input
              type="password"
              name="password"
              placeholder="Password (min 6 characters)"
              value={formData.password}
              onChange={handleChange}
            />

            <div className="auth-avatar-upload">
              <div className="auth-avatar-preview-wrap">
                {preview ? (
                  <img
                    src={preview}
                    alt="Avatar preview"
                    className="auth-avatar-preview"
                  />
                ) : (
                  <div className="auth-avatar-placeholder">?</div>
                )}
                <div>
                  <label className="auth-avatar-label">
                    Profile Picture (optional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="primary-btn auth-btn"
              disabled={submitting}
            >
              {submitting ? "Creating Account..." : "Create Anonymous Account"}
            </button>
          </form>

          {error && <p className="auth-error">{error}</p>}

          <p className="auth-footer">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </>
  );
}

export default SignupPage;