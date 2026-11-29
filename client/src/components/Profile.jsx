import { useState, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../services";
import { LogOut, Save, User, Mail, Lock } from "lucide-react";

export default function Profile() {
  const { user, logout, login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [username, setUsername] = useState(user?.username || "");
  const [email, setEmail] = useState(user?.email || "");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!username || !email) {
      alert("Username and Email are required.");
      return;
    }

    if (newPassword && !oldPassword) {
      alert("Please enter your current password to change to a new one.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.put("/auth/profile", {
        username,
        email,
        ...(newPassword ? { oldPassword, newPassword } : {}),
      });

      if (res.status === 200) {
        alert("Profile updated successfully!");
        login(res.data.user, user.token);
        setOldPassword("");
        setNewPassword("");
      } else {
        alert(res.data.message || "Update failed");
      }
    } catch (error) {
      alert(error.response?.data?.message || "An error occurred.");
    }
    setLoading(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="container d-flex justify-content-center align-items-center my-5">
      <div className="card p-4 shadow-lg" style={{ maxWidth: "500px", width: "100%" }}>
        <h2 className="mb-4 text-center fw-bold">👤 Your Profile</h2>

        <div className="mb-3">
          <label className="form-label">
            <User size={18} className="me-1" /> Username
          </label>
          <input
            type="text"
            className="form-control rounded-pill"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">
            <Mail size={18} className="me-1" /> Email
          </label>
          <input
            type="email"
            className="form-control rounded-pill"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">
            <Lock size={18} className="me-1" /> Current Password
          </label>
          <input
            type="password"
            className="form-control rounded-pill"
            placeholder="Required to change password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">
            <Lock size={18} className="me-1" /> New Password
          </label>
          <input
            type="password"
            className="form-control rounded-pill"
            placeholder="Leave blank to keep current"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            disabled={loading}
          />
        </div>

        <button
          className="btn btn-success w-100 mb-3 rounded-pill d-flex justify-content-center align-items-center"
          onClick={handleSave}
          disabled={loading}
        >
          <Save size={18} className="me-2" />
          {loading ? "Saving..." : "Save Changes"}
        </button>

        <button
          className="btn btn-outline-danger w-100 rounded-pill d-flex justify-content-center align-items-center"
          onClick={handleLogout}
        >
          <LogOut size={18} className="me-2" /> Logout
        </button>
      </div>
    </div>
  );
}
