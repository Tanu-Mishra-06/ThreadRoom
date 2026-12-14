import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useState } from "react";
import { loginUser } from "../services/authService";
import { isNitsEmail } from "../utils/userUtils";

function LoginPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = formData.email.trim().toLowerCase();
    if (!trimmedEmail || !formData.password) {
      setError("College email and password are required.");
      return;
    }

    if (!isNitsEmail(trimmedEmail)) {
      setError(
        "Only official NIT Silchar college emails (@nits.ac.in) are allowed."
      );
      return;
    }

    try {
      setSubmitting(true);
      const data = await loginUser({
        email: trimmedEmail,
        password: formData.password,
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="auth-page">
        <div className="auth-card">
          <h2>Login to ThreadRoom</h2>
          <p className="auth-subtext">
            Sign in with your NIT Silchar college email to enter the anonymous
            campus feed.
          </p>

          <form className="auth-form" onSubmit={handleLogin}>
            <input
              type="email"
              name="email"
              placeholder="College Email (@nits.ac.in)"
              value={formData.email}
              onChange={handleChange}
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
            />

            <button
              type="submit"
              className="primary-btn auth-btn"
              disabled={submitting}
            >
              {submitting ? "Logging in..." : "Login"}
            </button>
          </form>

          {error && <p className="auth-error">{error}</p>}

          <p className="auth-footer">
            Don’t have an account? <Link to="/signup">Create one</Link>
          </p>
        </div>
      </div>
    </>
  );
}

export default LoginPage;