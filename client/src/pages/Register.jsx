import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services";

const getRegisterErrorMessage = (error) => {
  const data = error?.response?.data;

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  if (data?.message) {
    return error?.response?.status
      ? `${data.message} (${error.response.status})`
      : data.message;
  }

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors
      .map((item) => item?.msg || item?.message || String(item))
      .join(", ");
  }

  if (error?.response?.status) {
    return `Registration failed with status ${error.response.status}. Please try again.`;
  }

  if (error?.request) {
    return "Unable to reach the server. Check that your backend is running on http://localhost:5000 and CORS allows this site.";
  }

  return error?.message || "Registration failed. Please try again.";
};

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const navigate = useNavigate();
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const clearForm = () => {
    setUsername("");
    setEmail("");
    setPassword("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");

    if (password.length < 8 || password.length > 72) {
      setMessageType("danger");
      setMessage("Password must be between 8 and 72 characters.");
      return;
    }

    setLoading(true);

    try {
      const res = await api.post("/auth/register", {
        name: username,
        email,
        password,
      });

      if (res.status === 201) {
        clearForm();
        setMessageType("success");
        setMessage("Registration successful! Redirecting to login...");

        redirectTimerRef.current = setTimeout(() => {
          navigate("/login");
        }, 1500);
      } else {
        setMessageType("danger");
        setMessage(
          res.data?.message || `Unexpected response status (${res.status}).`
        );
      }
    } catch (err) {
      setMessageType("danger");
      setMessage(getRegisterErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid bg-light min-vh-100 d-flex justify-content-center align-items-center px-3">
      <div
        className="card border-0 shadow-lg rounded-4 p-4 p-md-5 bg-white"
        style={{ maxWidth: "420px", width: "100%" }}
      >
        {/* Header */}
        <div className="text-center mb-4">
          <h2 className="fw-bold text-dark mb-1">Create Account</h2>
          <p className="text-muted small">Sign up to get started with your account</p>
        </div>

        {/* Alert Message */}
       {message && (
          <div
            className={`alert alert-${messageType} border border-${messageType}-subtle fw-medium py-2 px-3 small rounded-3`}
            role="alert"
          >
            {message}
          </div>
        )}
        {/* Form */}
        <form onSubmit={handleRegister}>
          <div className="mb-3">
            <label htmlFor="nameInput" className="form-label fw-semibold small text-secondary">
              Full Name
            </label>
            <input
              id="nameInput"
              type="text"
              className="form-control form-control-lg fs-6 rounded-3"
              placeholder="Jane Doe"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="emailInput" className="form-label fw-semibold small text-secondary">
              Email Address
            </label>
            <input
              id="emailInput"
              type="email"
              className="form-control form-control-lg fs-6 rounded-3"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="mb-4">
            <label htmlFor="passwordInput" className="form-label fw-semibold small text-secondary">
              Password
            </label>
            <div className="input-group">
              <input
                id="passwordInput"
                type={showPassword ? "text" : "password"}
                className="form-control form-control-lg fs-6 rounded-start-3"
                placeholder="Create a password (8-72 characters)"
                minLength={8}
                maxLength={72}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="form-text small">Use 8 to 72 characters.</div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg w-100 fs-6 fw-semibold rounded-3 shadow-sm"
            disabled={loading}
          >
            {loading ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                Creating account...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center mt-4 pt-2 border-top">
          <span className="text-muted small">
            Already have an account?{" "}
            <Link to="/login" className="fw-semibold text-decoration-none">
              Sign in
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
}