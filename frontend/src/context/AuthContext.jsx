import { createContext, useState, useEffect } from "react";
import {
    loginUser,
    logoutUser,
    getCurrentUser
} from "../api/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check existing login session
    useEffect(() => {
        const checkSession = async () => {
            try {
                const currentUser = await getCurrentUser();
                setUser(currentUser);
            } catch {
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkSession();
    }, []);

    // Login and retrieve user information
    const login = async (username, password) => {
        await loginUser(username, password);

        const currentUser = await getCurrentUser();
        setUser(currentUser);

        return currentUser;
    };

    // Logout and clear user information
    const logout = async () => {
        await logoutUser();
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                logout,
                isAuthenticated: Boolean(user)
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export default AuthContext;