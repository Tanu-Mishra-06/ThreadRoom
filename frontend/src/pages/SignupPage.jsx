import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useEffect, useState } from "react";
import { registerUser, sendSignupOtp } from "../services/authService";
import {
  generateAnonymousUsername,
  isNitsEmail,
  isValidUsername,
} from "../utils/userUtils";

function SignupPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState("details");
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState("");
  const [otp, setOtp] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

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

  const validateDetails = () => {
    const trimmedUsername = formData.username.trim();
    const trimmedEmail = formData.email.trim().toLowerCase();

    if (!trimmedUsername || !trimmedEmail || !formData.password) {
      return {
        error: "Please fill in your username, college email, and password.",
      };
    }

    if (!isNitsEmail(trimmedEmail)) {
      return {
        error:
          "Only official NIT Silchar college emails (@nits.ac.in) are allowed.",
      };
    }

    if (!isValidUsername(trimmedUsername)) {
      return {
        error:
          "Username must be 3–24 characters using letters, numbers, underscores, or hyphens.",
      };
    }

    if (formData.password.length < 6) {
      return { error: "Password must be at least 6 characters long." };
    }

    return { trimmedUsername, trimmedEmail };
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    const validation = validateDetails();
    if (validation.error) {
      setError(validation.error);
      return;
    }

    try {
      setSubmitting(true);
      await sendSignupOtp({
        username: validation.trimmedUsername,
        email: validation.trimmedEmail,
        password: formData.password,
      });

      setOtp("");
      setResendCooldown(30);
      setStep("otp");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || resending) return;
    setError("");
    setInfoMessage("");

    const validation = validateDetails();
    if (validation.error) {
      setError(validation.error);
      return;
    }

    try {
      setResending(true);
      await sendSignupOtp({
        username: validation.trimmedUsername,
        email: validation.trimmedEmail,
        password: formData.password,
      });
      setResendCooldown(30);
      setInfoMessage("A new OTP has been sent to your registered email.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend OTP");
    } finally {
      setResending(false);
    }
  };

  const handleVerifyAndSignup = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    const validation = validateDetails();
    if (validation.error) {
      setError(validation.error);
      return;
    }

    const cleanedOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanedOtp)) {
      setError("Please enter the 6-digit OTP sent to your email.");
      return;
    }

    try {
      setSubmitting(true);
      const payload = new FormData();
      payload.append("username", validation.trimmedUsername);
      payload.append("email", validation.trimmedEmail);
      payload.append("password", formData.password);
      payload.append("otp", cleanedOtp);
      if (profilePicture) {
        payload.append("profilePicture", profilePicture);
      }

      const data = await registerUser(payload);

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed");
    } finally {
      setSubmitting(false);
    }
  };

  const registeredEmail = formData.email.trim().toLowerCase();

  return (
    <>
      <Navbar />

      <div className="auth-page">
        <div className="auth-card">
          {step === "details" ? (
            <>
              <h2>Create your ThreadRoom account</h2>
              <p className="auth-subtext">
                Verify with your NIT Silchar college email. Your email is
                strictly private — only your anonymous username is ever visible.
              </p>

              <form className="auth-form" onSubmit={handleSendOtp}>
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
                  Don&apos;t use your real name. You can change your username
                  once a month (up to 3 times total).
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
                  {submitting ? "Sending OTP..." : "Continue & Send OTP"}
                </button>
              </form>
            </>
          ) : (
            <>
              <h2>Verify your email</h2>
              <p className="auth-subtext">
                An OTP has been sent to your registered email{" "}
                <strong>{registeredEmail}</strong>, verify the OTP.
              </p>

              <form className="auth-form" onSubmit={handleVerifyAndSignup}>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  className="otp-input"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                />

                <button
                  type="submit"
                  className="primary-btn auth-btn"
                  disabled={submitting}
                >
                  {submitting ? "Verifying OTP..." : "Verify OTP & Create Account"}
                </button>

                <div className="otp-actions-row">
                  <button
                    type="button"
                    className="otp-secondary-btn"
                    onClick={handleResendOtp}
                    disabled={resendCooldown > 0 || resending || submitting}
                  >
                    {resending
                      ? "Resending..."
                      : resendCooldown > 0
                        ? `Resend OTP (${resendCooldown}s)`
                        : "Resend OTP"}
                  </button>

                  <button
                    type="button"
                    className="otp-secondary-btn"
                    onClick={() => {
                      setStep("details");
                      setError("");
                      setInfoMessage("");
                    }}
                    disabled={submitting}
                  >
                    Edit Details
                  </button>
                </div>
              </form>
            </>
          )}

          {infoMessage && <p className="auth-success">{infoMessage}</p>}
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