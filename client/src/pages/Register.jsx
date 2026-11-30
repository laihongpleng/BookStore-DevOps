import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const clearForm = () => {
    setUsername("");
    setEmail("");
    setPassword("");
  };

  const handleRegister = async () => {
    try {
      const res = await api.post("/auth/register", {
        name: username,
        email,
        password
      });
      if (res.status === 201) {
        alert("Registration successfullll");
        clearForm();
        navigate("/login");
      } else {
        alert(res.data.message || "Registration failed");
      }
    } catch (e) {
      alert("Registration failed: " + (e.response?.data?.message || e.message));
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center min-vh-100">
      <div className="card p-4 shadow-sm" style={{ maxWidth: "400px", width: "100%" }}>
        <h3 className="text-center mb-4">Register</h3>
        <div className="mb-3">
          <label>Full Name</label>
          <input
            type="text"
            className="form-control"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div className="mb-3">
          <label>Email</label>
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="mb-3">
          <label>Password</label>
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button className="btn btn-success w-100" onClick={handleRegister}>
          Register
        </button>
        <div className="text-center mt-3">
          <small>
            Already have an account? <Link to="/login">Login</Link>
          </small>
        </div>
      </div>
    </div>
  );
}
