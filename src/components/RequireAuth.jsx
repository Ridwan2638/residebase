import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../lib/auth";

const RequireAuth = () => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" state={{ from: pathname }} replace />;
};

export default RequireAuth;
