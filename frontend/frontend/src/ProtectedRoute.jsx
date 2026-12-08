
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({
  user,
  role,
  allowedRoles,
  loading,
  children
}) {
  if (loading) {
    return <p>Checking authentication...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
