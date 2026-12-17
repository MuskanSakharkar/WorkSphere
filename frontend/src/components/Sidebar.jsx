import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
    FiBriefcase,
    FiGrid,
    FiUsers,
    FiLogOut,
    FiX
} from "react-icons/fi";
import { useAuth } from "../context/useAuth";

export default function Sidebar({ isOpen, onClose }) {

    const { logout } = useAuth();
    const navigate = useNavigate();

    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState("");

    const navigationItems = [
        {
            name: "Overview",
            path: "/dashboard",
            icon: FiGrid
        },
        {
            name: "Employees",
            path: "/employees",
            icon: FiUsers
        }
    ];

    const handleLogout = async () => {
        setLoggingOut(true);
        setError("");

        try {
            await logout();
            onClose();
            navigate("/login", { replace: true });
        } catch {
            setError("Unable to sign out. Please try again.");
        } finally {
            setLoggingOut(false);
        }
    };

    return (
        <>
            {isOpen && (
                <button
                    type="button"
                    className="sidebar-overlay"
                    aria-label="Close navigation menu"
                    onClick={onClose}
                />
            )}

            <aside
                id="app-sidebar"
                className={`app-sidebar ${isOpen ? "sidebar-open" : ""}`}
            >

                <div className="sidebar-header">

                    <div className="sidebar-brand">

                        <div className="sidebar-brand-icon">
                            <FiBriefcase />
                        </div>

                        <div className="sidebar-brand-text">
                            <span>WorkSphere</span>
                            <small>Employee Management</small>
                        </div>

                    </div>

                    <button
                        type="button"
                        className="sidebar-close-btn"
                        aria-label="Close sidebar"
                        onClick={onClose}
                    >
                        <FiX />
                    </button>

                </div>

                <div className="sidebar-content">

                    <span className="sidebar-section-label">
                        WORKSPACE
                    </span>

                    <nav
                        className="sidebar-navigation"
                        aria-label="Main navigation"
                    >

                        {navigationItems.map((item) => {

                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end
                                    onClick={onClose}
                                    className={({ isActive }) =>
                                        `sidebar-link ${
                                            isActive ? "active" : ""
                                        }`
                                    }
                                >
                                    <Icon aria-hidden="true" />
                                    <span>{item.name}</span>
                                </NavLink>
                            );
                        })}

                    </nav>

                </div>

                <div className="sidebar-footer">

                    {error && (
                        <p
                            className="sidebar-error"
                            role="alert"
                        >
                            {error}
                        </p>
                    )}

                    <button
                        type="button"
                        className="sidebar-logout-btn"
                        onClick={handleLogout}
                        disabled={loggingOut}
                    >
                        <FiLogOut aria-hidden="true" />

                        <span>
                            {loggingOut
                                ? "Signing out..."
                                : "Sign out"}
                        </span>
                    </button>

                    <div className="sidebar-version">
                        WorkSphere v1.0
                    </div>

                </div>

            </aside>
        </>
    );
}
