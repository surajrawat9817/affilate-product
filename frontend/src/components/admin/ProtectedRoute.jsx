import { Navigate, Outlet, useLocation } from "react-router-dom";

import { Loader } from "../common/Loader.jsx";
import { useAuth } from "../../hooks/useAuth.js";

export function ProtectedRoute() {
  const location = useLocation();
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loader label="Restoring admin session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

