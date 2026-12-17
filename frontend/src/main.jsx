import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import App from "./App";

// Bootstrap CSS
import "bootstrap/dist/css/bootstrap.min.css";

// WorkSphere Custom CSS
import "./index.css";
import "./styles/auth.css";
import "./styles/dashboard.css";
import "./styles/overview.css";
import "./styles/employees.css";
import "./styles/employeeImport.css";
import "./styles/employeeExport.css";

createRoot(document.getElementById("root")).render(

    <StrictMode>

        <BrowserRouter>

            <AuthProvider>

                <App />

            </AuthProvider>

        </BrowserRouter>

    </StrictMode>
);
