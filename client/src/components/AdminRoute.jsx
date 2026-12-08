
import { Navigate, Outlet } from "react-router-dom";

const AdminRoute = () => {
  const token = localStorage.getItem("adminToken");

  let admin = null;

  try {
    admin = JSON.parse(
      localStorage.getItem("adminInfo") || "null"
    );
  } catch {
    admin = null;
  }

  if (!token || admin?.role !== "admin") {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
};

export default AdminRoute;
