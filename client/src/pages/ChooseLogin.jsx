
import { useNavigate } from "react-router";
import {
  UserRound,
  ShieldCheck,
  ArrowLeft,
  BookOpen,
  ChevronRight
} from "lucide-react";

const ChooseLogin = () => {
  const navigate = useNavigate();

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center p-3"
      style={{
        background: "linear-gradient(135deg, #eef4ff, #f8faff)"
      }}
    >
      <div
        className="card border-0 shadow-lg rounded-4 p-4 p-md-5 w-100"
        style={{ maxWidth: "700px" }}
      >
        {/* Header */}
        <div className="text-center mb-4">
          <div className="text-primary mb-3">
            <BookOpen size={52} />
          </div>

          <h2 className="fw-bold">Welcome to BookStore</h2>

          <p className="text-muted">
            Please select your account type to continue.
          </p>
        </div>

        {/* Login choices */}
        <div className="row g-4">

          {/* Customer Login */}
          <div className="col-md-6">
            <button
              type="button"
              onClick={() => navigate("/customer/login")}
              className="btn btn-outline-primary w-100 rounded-4 p-4 h-100"
            >
              <UserRound size={48} className="mb-3" />

              <h5 className="fw-bold">
                Login as Customer
              </h5>

              <p className="small mb-3">
                Browse books, purchase books, and manage your account.
              </p>

              <span className="fw-semibold">
                Continue <ChevronRight size={18} />
              </span>
            </button>
          </div>

          {/* Admin Login */}
          <div className="col-md-6">
            <button
              type="button"
              onClick={() => navigate("/admin/login")}
              className="btn btn-outline-success w-100 rounded-4 p-4 h-100"
            >
              <ShieldCheck size={48} className="mb-3" />

              <h5 className="fw-bold">
                Login as Admin
              </h5>

              <p className="small mb-3">
                Access the admin dashboard and manage bookstore books.
              </p>

              <span className="fw-semibold">
                Continue <ChevronRight size={18} />
              </span>
            </button>
          </div>

        </div>

        {/* Back to website */}
        <div className="text-center mt-4">
          <button
            type="button"
            className="btn btn-link text-decoration-none"
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={16} className="me-1" />
            Back to BookStore
          </button>
        </div>

      </div>
    </div>
  );
};

export default ChooseLogin;
