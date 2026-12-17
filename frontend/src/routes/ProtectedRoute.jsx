import { Navigate, Outlet } from "react-router-dom";
import { Spinner } from "react-bootstrap";
import { useAuth } from "../context/useAuth";

export default function ProtectedRoute() {

    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div
                className="d-flex flex-column justify-content-center align-items-center min-vh-100"
                role="status"
            >
                <Spinner animation="border" variant="primary" />

                <p className="mt-3 text-secondary">
                    Loading WorkSphere...
                </p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}