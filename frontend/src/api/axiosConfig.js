
import axios from "axios";

// Centralized backend API configuration
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ||
        (import.meta.env.PROD ? "/api" : "http://localhost:8181/api"),
    withCredentials: true,
    withXSRFToken: false
});

// Retrieve a fresh CSRF token
export const getCsrfToken = async () => {
    const response = await api.get("/auth/csrf");
    return response.data.token;
};

// Attach CSRF token to requests that modify data
api.interceptors.request.use(async (config) => {
    const method = config.method?.toLowerCase();

    if (["post", "put", "patch", "delete"].includes(method)) {
        const token = await getCsrfToken();
        config.headers["X-XSRF-TOKEN"] = token;
    }

    return config;
});

export default api;
