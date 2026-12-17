
import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function DashboardLayout() {

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const openSidebar = () => {
        setIsSidebarOpen(true);
    };

    const closeSidebar = () => {
        setIsSidebarOpen(false);
    };

    useEffect(() => {

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setIsSidebarOpen(false);
            }
        };

        const desktopQuery = window.matchMedia(
            "(min-width: 992px)"
        );

        const handleScreenChange = (event) => {
            if (event.matches) {
                setIsSidebarOpen(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        desktopQuery.addEventListener(
            "change",
            handleScreenChange
        );

        return () => {

            window.removeEventListener(
                "keydown",
                handleKeyDown
            );

            desktopQuery.removeEventListener(
                "change",
                handleScreenChange
            );
        };

    }, []);

    useEffect(() => {

        if (!isSidebarOpen) {
            return;
        }

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };

    }, [isSidebarOpen]);

    return (
        <div className="dashboard-layout">

            <Sidebar
                isOpen={isSidebarOpen}
                onClose={closeSidebar}
            />

            <div className="dashboard-main">

                <Header
                    onMenuClick={openSidebar}
                    isSidebarOpen={isSidebarOpen}
                />

                <main
                    className="dashboard-content"
                    id="main-content"
                >
                    <Outlet />
                </main>

            </div>

        </div>
    );
}
