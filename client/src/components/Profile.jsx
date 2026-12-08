
import { useState, useContext, useEffect } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../services";
import {
  LogOut,

  User,
  Mail,

  ShoppingBag,
  Package,
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw
} from "lucide-react";

export default function Profile() {
  const { user,  logout, } = useContext(AuthContext);
  const navigate = useNavigate();

  const [username, setUsername] = useState(
    user?.username || user?.name || ""
  );
  const [email, setEmail] = useState(user?.email || "");
  // const [oldPassword, setOldPassword] = useState("");
  // const [newPassword, setNewPassword] = useState("");
  // const [loading, setLoading] = useState(false);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    setUsername(user?.username || user?.name || "");
    setEmail(user?.email || "");
  }, [user]);

  useEffect(() => {
    async function fetchOrderHistory() {
      if (!user?.id) {
        setOrders([]);
        setOrdersLoading(false);
        return;
      }

      try {
        setOrdersLoading(true);
        setOrdersError("");

        const response = await api.get(
          `/orders/customer/${user.id}`
        );

        const data = response.data;

setOrders(
  Array.isArray(data)
    ? data
    : data.orders || data.data || []
);
      } catch (error) {
        console.error("Error loading order history:", error);
        setOrdersError(
          error.response?.data?.message ||
          "Failed to load order history."
        );
      } finally {
        setOrdersLoading(false);
      }
    }

    fetchOrderHistory();
  }, [user?.id]);

  // const handleSave = async () => {
  //   if (!username.trim() || !email.trim()) {
  //     alert("Name and email are required.");
  //     return;
  //   }

  //   if (newPassword && !oldPassword) {
  //     alert("Please enter your current password to change your password.");
  //     return;
  //   }

  //   setLoading(true);

  //   try {
  //     const response = await api.put("/auth/profile", {
  //       username: username.trim(),
  //       email: email.trim(),
  //       ...(newPassword ? { oldPassword, newPassword } : {}),
  //     });

  //     if (response.status === 200) {
  //       login(response.data.user, token);

  //       alert("Profile updated successfully!");

  //       setOldPassword("");
  //       setNewPassword("");
  //     }
  //   } catch (error) {
  //     alert(
  //       error.response?.data?.message ||
  //       "An error occurred while updating your profile."
  //     );
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "bg-success-subtle text-success";

      case "processing":
        return "bg-info-subtle text-info";

      case "cancelled":
        return "bg-danger-subtle text-danger";

      case "pending":
        return "bg-warning-subtle text-warning-emphasis";

      default:
        return "bg-secondary-subtle text-secondary";
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return <CheckCircle size={15} />;

      case "cancelled":
        return <XCircle size={15} />;

      default:
        return <Clock size={15} />;
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div
      className="container py-2"
      style={{ maxWidth: "1100px" }}
    >
      <div className="mb-4">
        <h2 className="fw-bold mb-1">My Account</h2>
        <p className="text-muted">
          Manage your profile and view your book purchases.
        </p>
      </div>

      <div className="card border-0 shadow-sm rounded-4 mb-4">
        <div
          className="card-body p-4"
          style={{
            background: "linear-gradient(120deg, #f5e8ff, #fff0f5)",
            borderRadius: "1rem",
          }}
        >
          <div className="d-flex align-items-center gap-3">
            <div
              className="rounded-circle d-flex align-items-center justify-content-center"
              style={{
                width: "75px",
                height: "75px",
                backgroundColor: "#ffffff",
                color: "#8144a8",
              }}
            >
              <User size={38} />
            </div>

            <div>
              <h3 className="fw-bold mb-1">
                Hello, {user?.name || user?.username || "Reader"}!
              </h3>

              <p className="text-muted mb-1">{user?.email}</p>

              <span className="badge rounded-pill bg-white text-dark">
                {user?.role || "Customer"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">
              <div className="d-flex align-items-center mb-4">
                <User className="me-2 text-primary" size={22} />
                <h4 className="fw-bold mb-0">Personal Information</h4>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">
                  <User size={16} className="me-2" />
                  Name
                </label>

                <input
                  type="text"
                  className="form-control rounded-3"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">
                  <Mail size={16} className="me-2" />
                  Email
                </label>

                <input
                  type="email"
                  className="form-control rounded-3"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>


              <button
                className="btn btn-outline-danger w-100 rounded-pill"
                onClick={handleLogout}
              >
                <LogOut size={17} className="me-2" />
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                <div className="d-flex align-items-center">
                  <ShoppingBag
                    className="me-2 text-primary"
                    size={23}
                  />
                  <h4 className="fw-bold mb-0">Order History</h4>
                </div>

                <span className="badge rounded-pill bg-light text-dark">
                  {orders.length} Orders
                </span>
              </div>

              {ordersLoading ? (
                <div className="text-center py-5">
                  <div
                    className="spinner-border text-primary"
                    role="status"
                  ></div>
                  <p className="text-muted mt-2">
                    Loading your orders...
                  </p>
                </div>
              ) : ordersError ? (
                <div className="text-center py-4">
                  <p className="text-danger">{ordersError}</p>

                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => window.location.reload()}
                  >
                    <RefreshCw size={15} className="me-2" />
                    Try Again
                  </button>
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-5">
                  <ShoppingBag
                    size={50}
                    className="text-muted mb-3"
                  />

                  <h5 className="fw-bold">No orders yet</h5>

                  <p className="text-muted">
                    Your book purchase history will appear here.
                  </p>

                  <button
                    className="btn btn-primary rounded-pill px-4"
                    onClick={() => navigate("/")}
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <div
                    className="d-flex flex-column gap-3"
                    style={{
                       maxHeight: "350px",
                      overflowY: "auto",
                        overflowX: "hidden",
                        paddingRight: "10px",
                  }}
                >
  
                  {orders.map((order) => (
                    <div
                      key={order._id}
                      className="border rounded-4 p-3"
                    >
                      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                        <div>
                          <h6 className="fw-bold mb-1">
                            Order #{order._id?.slice(-8).toUpperCase()}
                          </h6>

                          <small className="text-muted d-flex align-items-center">
                            <CalendarDays size={14} className="me-2" />
                            {formatDate(order.createdAt)}
                          </small>
                        </div>

                        <span
                          className={`badge rounded-pill d-flex align-items-center gap-1 p-2 ${getStatusStyle(order.status)}`}
                        >
                          {getStatusIcon(order.status)}
                          {order.status}
                        </span>
                      </div>

                      <div className="bg-light rounded-3 p-3 mb-3">
                        {order.items?.map((item, index) => (
                          <div
                            key={item._id || item.bookId || index}
                            className="d-flex justify-content-between align-items-center mb-2"
                          >
                            <div>
                              <span className="fw-semibold">
                                {item.bookName}
                              </span>

                              <small className="text-muted d-block">
                                Quantity: {item.quantity}
                              </small>
                            </div>

                            <span className="fw-semibold">
                              $
                              {(
                                Number(item.price) *
                                Number(item.quantity)
                              ).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">
                          <Package size={16} className="me-1" />
                          Total Amount
                        </span>

                        <h5 className="fw-bold text-primary mb-0">
                          ${Number(order.totalPrice || 0).toFixed(2)}
                        </h5>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
