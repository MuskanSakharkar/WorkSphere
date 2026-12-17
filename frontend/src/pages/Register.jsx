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
    FiArrowRight,
    FiCheckCircle
} from "react-icons/fi";

import AuthLayout from "../components/AuthLayout";
import { registerUser } from "../api/authService";
import { useAuth } from "../context/useAuth";

const initialFormData = {
    firstName: "",
    lastName: "",
    username: "",
    password: "",
    confirmPassword: ""
};

export default function Register() {

    const navigate = useNavigate();
    const { isAuthenticated, loading } = useAuth();

    const [formData, setFormData] = useState({
        ...initialFormData
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
    };

    const handleSubmit = async (event) => {

        event.preventDefault();
        setError("");

        const userData = {
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            username: formData.username.trim(),
            password: formData.password
        };

        if (
            !userData.firstName ||
            !userData.lastName ||
            !userData.username ||
            !userData.password
        ) {
            setError("Please complete all required fields.");
            return;
        }

        if (userData.password.length < 8) {
            setError(
                "Password must contain at least 8 characters."
            );
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);

        try {

            await registerUser(userData);

            setSuccess(true);
            setFormData({ ...initialFormData });

        } catch (err) {

            if (err.response?.status === 409) {
                setError("This username is already taken.");
            } else if (err.response?.status === 400) {
                setError("Please check your registration details.");
            } else {
                setError(
                    "Unable to create your account. Please try again."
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
            title="Create an account"
            subtitle="Get started with your workspace"
            variant="register"
        >

            {success ? (

                <div className="auth-success-state">

                    <div className="auth-success-icon">
                        <FiCheckCircle aria-hidden="true" />
                    </div>

                    <h2>Account created!</h2>

                    <p>
                        Your WorkSphere account is ready.
                        Sign in to access your workspace.
                    </p>

                    <Button
                        className="auth-submit-btn"
                        onClick={() =>
                            navigate("/login", { replace: true })
                        }
                    >
                        Continue to sign in
                        <FiArrowRight aria-hidden="true" />
                    </Button>

                </div>

            ) : (

                <>

                    {error && (
                        <Alert variant="danger" role="alert">
                            {error}
                        </Alert>
                    )}

                    <Form onSubmit={handleSubmit}>

                        {/* First and Last Name */}

                        <div className="auth-name-row">

                            <Form.Group
                                className="auth-field"
                                controlId="registerFirstName"
                            >
                                <Form.Label>
                                    First name
                                </Form.Label>

                                <Form.Control
                                    type="text"
                                    name="firstName"
                                    placeholder="First name"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    autoComplete="given-name"
                                    maxLength={100}
                                    disabled={submitting}
                                    required
                                />
                            </Form.Group>

                            <Form.Group
                                className="auth-field"
                                controlId="registerLastName"
                            >
                                <Form.Label>
                                    Last name
                                </Form.Label>

                                <Form.Control
                                    type="text"
                                    name="lastName"
                                    placeholder="Last name"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    autoComplete="family-name"
                                    maxLength={100}
                                    disabled={submitting}
                                    required
                                />
                            </Form.Group>

                        </div>

                        {/* Username */}

                        <Form.Group
                            className="auth-field"
                            controlId="registerUsername"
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
                                    name="username"
                                    placeholder="Choose a username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    autoComplete="username"
                                    maxLength={100}
                                    disabled={submitting}
                                    required
                                />

                            </div>

                        </Form.Group>

                        {/* Password */}

                        <Form.Group
                            className="auth-field"
                            controlId="registerPassword"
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
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="password"
                                    className="auth-password-input"
                                    placeholder="Create a password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    aria-describedby="passwordHint"
                                    disabled={submitting}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    aria-label={
                                        showPassword
                                            ? "Hide passwords"
                                            : "Show passwords"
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

                            <Form.Text
                                id="passwordHint"
                                className="auth-field-hint"
                            >
                                At least 8 characters.
                            </Form.Text>

                        </Form.Group>

                        {/* Confirm Password */}

                        <Form.Group
                            className="auth-field"
                            controlId="registerConfirmPassword"
                        >
                            <Form.Label>
                                Confirm password
                            </Form.Label>

                            <div className="auth-input-wrapper">

                                <FiLock
                                    className="auth-input-icon"
                                    aria-hidden="true"
                                />

                                <Form.Control
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="confirmPassword"
                                    placeholder="Confirm your password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    disabled={submitting}
                                    required
                                />

                            </div>

                        </Form.Group>

                        {/* Create Account Button */}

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
                                    Creating account...
                                </>
                            ) : (
                                <>
                                    Create account
                                    <FiArrowRight aria-hidden="true" />
                                </>
                            )}

                        </Button>

                    </Form>

                    <p className="auth-switch">

                        Already have an account?{" "}

                        <Link to="/login">
                            Sign in
                        </Link>

                    </p>

                </>

            )}

        </AuthLayout>
    );
}
