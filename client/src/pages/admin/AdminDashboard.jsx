
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Users,
  ShoppingBag,
  DollarSign,
  RefreshCw
} from "lucide-react";

import adminApi from "../../services/adminApi";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(Number(amount || 0));

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString();
};

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminApi.get("/dashboard");

      setStats(response.data.stats);
      setRecentOrders(response.data.recentOrders || []);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminInfo");
        navigate("/admin/login", { replace: true });
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const cards = [
    {
      title: "Total Books",
      value: stats.totalBooks,
      icon: BookOpen,
      color: "primary"
    },
    {
      title: "Total Customers",
      value: stats.totalUsers,
      icon: Users,
      color: "success"
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: "warning"
    },
    {
      title: "Total Revenue",
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      color: "info"
    }
  ];

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h3 className="fw-bold mb-1">Dashboard Overview</h3>
          <p className="text-muted mb-0">
            Monitor your bookstore performance.
          </p>
        </div>

        <button
          className="btn btn-outline-primary d-flex align-items-center gap-2"
          onClick={loadDashboard}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" />
          <p className="text-muted mt-2">Loading dashboard...</p>
        </div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div className="col-12 col-sm-6 col-xl-3" key={card.title}>
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body d-flex justify-content-between align-items-center">
                      <div>
                        <p className="text-muted mb-2">
                          {card.title}
                        </p>
                        <h3 className="fw-bold mb-0">
                          {card.value}
                        </h3>
                      </div>

                      <div
                        className={`bg-${card.color}-subtle text-${card.color} rounded-3 p-3`}
                      >
                        <Icon size={25} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3">
              <h5 className="fw-bold mb-0">Recent Orders</h5>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Order ID</th>
                    <th>Customer ID</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        No orders found.
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map((order) => (
                      <tr key={order._id}>
                        <td className="fw-semibold">
                          #{String(order._id).slice(-6).toUpperCase()}
                        </td>

                        <td>{order.customerId}</td>

                        <td>{formatDate(order.createdAt)}</td>

                        <td>{formatCurrency(order.totalPrice)}</td>

                        <td>
                          <span
                            className={`badge ${
                              order.status === "completed"
                                ? "bg-success"
                                : order.status === "cancelled"
                                ? "bg-danger"
                                : "bg-warning text-dark"
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-muted small mt-3">
            Revenue is calculated from completed orders only.
          </p>
        </>
      )}
    </div>
  );
}
