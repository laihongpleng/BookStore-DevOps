import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services";
import { AuthContext } from "../contexts/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault(); 
    setMessage("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { email, password });

      if (res.status === 200 && res.data.token) {
        login(res.data.user, res.data.token);
        navigate("/");
      } else {
        setMessageType("danger");
        setMessage(res.data.message || "Invalid credentials. Please try again.");
      }
    } catch (e) {
      setMessageType("danger");
      setMessage(
        e.response?.data?.message || "Login failed. Please check your email and password."
      );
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
          <h2 className="fw-bold text-dark mb-1">Welcome Back</h2>
          <p className="text-muted small">Sign in to continue to your account</p>
        </div>

        {/* Alert Message */}
        {message && (
          <div className={`alert alert-${messageType} py-2 small rounded-3`} role="alert">
            {message}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin}>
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
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label htmlFor="passwordInput" className="form-label fw-semibold small text-secondary mb-0">
                Password
              </label>
            </div>
            <div className="input-group">
              <input
                id="passwordInput"
                type={showPassword ? "text" : "password"}
                className="form-control form-control-lg fs-6 rounded-start-3"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>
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
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center mt-4 pt-2 border-top">
          <span className="text-muted small">
            Don&apos;t have an account?{" "}
            <Link to="/register" className="fw-semibold text-decoration-none">
              Create one
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
}