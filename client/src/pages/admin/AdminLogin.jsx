
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import adminApi from "../../services/adminApi";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await adminApi.post("/login", {
        email,
        password
      });

      const { token, admin } = response.data;

      if (!token || admin?.role !== "admin") {
        setMessage("This account does not have Admin access.");
        return;
      }

      localStorage.setItem("adminToken", token);
      localStorage.setItem("adminInfo", JSON.stringify(admin));

      navigate("/admin/dashboard", { replace: true });
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Login failed. Please check your Admin email and password."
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
        <div className="text-center mb-4">
          <h2 className="fw-bold text-dark mb-1">
            Welcome Back
          </h2>
          <p className="text-muted small">
            Sign in to access your Admin Dashboard.
          </p>
        </div>

        {message && (
          <div className="alert alert-danger py-2 small rounded-3">
            {message}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label
              htmlFor="adminEmail"
              className="form-label fw-semibold small text-secondary"
            >
              Email Address
            </label>

            <input
              id="adminEmail"
              type="email"
              className="form-control form-control-lg fs-6 rounded-3"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="mb-4">
            <label
              htmlFor="adminPassword"
              className="form-label fw-semibold small text-secondary"
            >
              Password
            </label>

            <input
              id="adminPassword"
              type="password"
              className="form-control form-control-lg fs-6 rounded-3"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg w-100 fs-6 fw-semibold rounded-3 shadow-sm"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="text-center mt-4 pt-3 border-top">
          <small className="text-muted">
            BookStore Management System
          </small>

          <div className="mt-2">
            <Link to="/Login" className="small text-decoration-none">
              Back to Customer Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
