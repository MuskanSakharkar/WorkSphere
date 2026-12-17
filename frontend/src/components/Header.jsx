import { useLocation } from "react-router-dom";
import { FiMenu } from "react-icons/fi";
import { useAuth } from "../context/useAuth";

export default function Header({ onMenuClick, isSidebarOpen }) {

    const { user } = useAuth();
    const location = useLocation();

    const pageTitles = {
        "/dashboard": "Overview",
        "/employees": "Employees"
    };

    const pageTitle =
        pageTitles[location.pathname] || "Workspace";

    const username = user?.username || "User";

    const avatarInitial =
        username.charAt(0).toUpperCase();

    return (
        <header className="app-header">

            <div className="header-left">

                <button
                    type="button"
                    className="header-menu-btn"
                    aria-label="Open navigation menu"
                    aria-expanded={isSidebarOpen}
                    aria-controls="app-sidebar"
                    onClick={onMenuClick}
                >
                    <FiMenu />
                </button>

                <div className="header-page-info">

                    <h1 className="header-page-title">
                        {pageTitle}
                    </h1>

                    <div className="header-breadcrumb">
                        <span>Workspace</span>
                        <span>/</span>
                        <span>{pageTitle}</span>
                    </div>

                </div>

            </div>

            <div className="header-right">

                <div className="header-profile">

                    <div
                        className="header-avatar"
                        aria-hidden="true"
                    >
                        {avatarInitial}
                    </div>

                    <div className="header-user-info">

                        <span className="header-username">
                            {username}
                        </span>

                        <small className="header-user-role">
                            Workspace user
                        </small>

                    </div>

                </div>

            </div>

        </header>
    );
}
