import { useState } from "react";
import {
    Link,
    Navigate,
    useNavigate
} from "react-router-dom";

import {
    Form,
    Button,
    Alert,
    Spinner
} from "react-bootstrap";

import {
    FiUser,
    FiLock,
    FiEye,
    FiEyeOff,
    FiArrowRight
} from "react-icons/fi";

import { useAuth } from "../context/useAuth";
import AuthLayout from "../components/AuthLayout";

export default function Login() {

    const navigate = useNavigate();

    const {
        login,
        isAuthenticated,
        loading
    } = useAuth();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event) => {

        event.preventDefault();
        setError("");

        if (!username.trim() || !password) {
            setError("Please enter your username and password.");
            return;
        }

        setSubmitting(true);

        try {

            await login(username.trim(), password);

            navigate("/dashboard", {
                replace: true
            });

        } catch (err) {

            if (err.response?.status === 401) {
                setError("Invalid username or password.");
            } else {
                setError(
                    "Unable to sign in. Please try again."
                );
            }

        } finally {

            setSubmitting(false);
        }
    };

    if (!loading && isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Sign in to your workspace"
            variant="login"
        >

            {error && (
                <Alert variant="danger" role="alert">
                    {error}
                </Alert>
            )}

            <Form onSubmit={handleSubmit}>

                {/* Username */}

                <Form.Group
                    className="auth-field"
                    controlId="loginUsername"
                >

                    <Form.Label>
                        Username
                    </Form.Label>

                    <div className="auth-input-wrapper">

                        <FiUser
                            className="auth-input-icon"
                            aria-hidden="true"
                        />

                        <Form.Control
                            type="text"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(event) =>
                                setUsername(event.target.value)
                            }
                            autoComplete="username"
                            disabled={submitting}
                            required
                        />

                    </div>

                </Form.Group>

                {/* Password */}

                <Form.Group
                    className="auth-field"
                    controlId="loginPassword"
                >

                    <Form.Label>
                        Password
                    </Form.Label>

                    <div className="auth-input-wrapper">

                        <FiLock
                            className="auth-input-icon"
                            aria-hidden="true"
                        />

                        <Form.Control
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            className="auth-password-input"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            autoComplete="current-password"
                            disabled={submitting}
                            required
                        />

                        <button
                            type="button"
                            className="password-toggle"
                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                            onClick={() =>
                                setShowPassword(
                                    (previous) => !previous
                                )
                            }
                        >
                            {showPassword
                                ? <FiEyeOff />
                                : <FiEye />}
                        </button>

                    </div>

                </Form.Group>

                {/* Sign In Button */}

                <Button
                    type="submit"
                    className="auth-submit-btn"
                    disabled={submitting || loading}
                >

                    {submitting ? (
                        <>
                            <Spinner
                                animation="border"
                                size="sm"
                                aria-hidden="true"
                            />
                            Signing in...
                        </>
                    ) : (
                        <>
                            Sign in
                            <FiArrowRight aria-hidden="true" />
                        </>
                    )}

                </Button>

            </Form>

            {/* Registration Link */}

            <p className="auth-switch">

                New to WorkSphere?{" "}

                <Link to="/register">
                    Create an account
                </Link>

            </p>

        </AuthLayout>
    );
}
