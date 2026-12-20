import { Navigate } from "react-router-dom";
import Spinner from "./Spinner";

export default function ProtectedRoute({ user, role, allowedRoles = [], loading, children }) {
    if (loading) {
        return (
            <div style={{ display: "grid", placeItems: "center", minHeight: "60vh" }}>
                <Spinner text="Checking your access..." />
            </div>
        );
    }

    if (!user) return <Navigate to="/login" replace />;
    if (allowedRoles.length && !allowedRoles.includes(role)) {
        return <Navigate to="/" replace />;
    }
    return children;
}