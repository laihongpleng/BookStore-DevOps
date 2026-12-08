
import { useState } from "react";
import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation
} from "react-router-dom";

import {
  LayoutDashboard,
  BookOpen,
  LogOut,
  Menu,
  X,
  Store
} from "lucide-react";

import logo from "../assets/logo_bookstore.jpg";

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const adminInfo = JSON.parse(
    localStorage.getItem("adminInfo") || "{}"
  );

  const menuItems = [
    {
      title: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard
    },
    {
      title: "Books Management",
      path: "/admin/books",
      icon: BookOpen
    }
  ];

  const currentPage =
    menuItems.find((item) => item.path === location.pathname)?.title ||
    "Admin";

  const handleLogout = () => {
    const confirmed = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmed) return;

    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminInfo");

    navigate("/admin/login", { replace: true });
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div
      className="d-flex min-vh-100 bg-light"
      style={{ overflowX: "hidden" }}
    >

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100"
          style={{
            background: "rgba(0,0,0,0.45)",
            zIndex: 1040
          }}
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className="bg-white border-end d-flex flex-column"
        style={{
          width: "260px",
          minWidth: "260px",
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 1050,
          transform: sidebarOpen
            ? "translateX(0)"
            : undefined,
          transition: "transform 0.3s ease"
        }}
      >

        {/* Logo */}
        <div className="p-4 border-bottom d-flex align-items-center justify-content-between">

          <div className="d-flex align-items-center gap-2">
            <img
              src={logo}
              alt="Bookstore Logo"
              style={{
                width: "42px",
                height: "42px",
                objectFit: "contain"
              }}
            />

            <div>
              <h5 className="fw-bold mb-0">
                BookStore
              </h5>

              <small className="text-muted">
                Admin Panel
              </small>
            </div>
          </div>

          <button
            className="btn btn-light d-lg-none"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>

        </div>

        {/* Navigation */}
        <div className="p-3 flex-grow-1">

          <small className="text-muted fw-semibold px-3">
            MAIN MENU
          </small>

          <nav className="mt-3 d-flex flex-column gap-2">

            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `d-flex align-items-center gap-3 px-3 py-3 rounded-3 text-decoration-none fw-semibold ${
                      isActive
                        ? "bg-primary text-white shadow-sm"
                        : "text-secondary"
                    }`
                  }
                >
                  <Icon size={19} />
                  <span>{item.title}</span>
                </NavLink>
              );
            })}

          </nav>
        </div>

        {/* Admin Profile and Logout */}
        <div className="p-3 border-top">

          <div className="d-flex align-items-center gap-2 mb-3 px-2">

            <div
              className="rounded-circle bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center fw-bold"
              style={{
                width: "42px",
                height: "42px",
                flexShrink: 0
              }}
            >
              {(adminInfo.name || "A")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="overflow-hidden">
              <div className="fw-semibold text-truncate">
                {adminInfo.name || "Administrator"}
              </div>

              <small className="text-muted text-truncate d-block">
                {adminInfo.email || "Admin Account"}
              </small>
            </div>

          </div>

          <button
            onClick={handleLogout}
            className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2"
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>

      </aside>

      {/* Main Content */}
      <main
        className="flex-grow-1 min-vh-100"
        style={{
          marginLeft: "260px",
          minWidth: 0
        }}
      >

        {/* Header */}
        <header className="bg-white border-bottom px-3 px-md-4 py-3 d-flex align-items-center justify-content-between sticky-top">

          <div className="d-flex align-items-center gap-3">

            <button
              className="btn btn-light d-lg-none"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={21} />
            </button>

            <div>
              <h5 className="fw-bold mb-0">
                {currentPage}
              </h5>

              <small className="text-muted">
                BookStore Administration
              </small>
            </div>

          </div>

          <div className="d-none d-sm-flex align-items-center gap-2 text-muted">
            <Store size={18} />
            <small>Admin Panel</small>
          </div>

        </header>

        {/* Page Content */}
        <div className="p-3 p-md-4">
          <Outlet />
        </div>

      </main>

      {/* Responsive Styles */}
      <style>
        {`
          @media (max-width: 991.98px) {
            aside {
              transform: translateX(-100%);
            }

            main {
              margin-left: 0 !important;
              width: 100%;
            }
          }

          @media (min-width: 992px) {
            aside {
              transform: translateX(0) !important;
            }
          }
        `}
      </style>

    </div>
  );
};

export default AdminLayout;
