
import { FiBriefcase } from "react-icons/fi";

export default function AuthLayout({
    children,
    title,
    subtitle,
    variant = "login"
}) {

    return (
        <main className="auth-shell">

            {/* Decorative Background */}

            <div
                className="auth-background"
                aria-hidden="true"
            >
                <div className="auth-wave auth-wave-one" />
                <div className="auth-wave auth-wave-two" />
                <div className="auth-wave auth-wave-three" />
                <div className="auth-background-glow" />
            </div>

            {/* Authentication Card */}

            <section
                className={`auth-card auth-card-${variant}`}
                aria-labelledby="auth-title"
            >

                {/* WorkSphere Branding */}

                <div className="auth-card-brand">

                    <div className="auth-card-brand-icon">
                        <FiBriefcase aria-hidden="true" />
                    </div>

                    <span>WorkSphere</span>

                </div>

                {/* Page Heading */}

                <div className="auth-card-heading">

                    <h1 id="auth-title">
                        {title}
                    </h1>

                    <p>{subtitle}</p>

                </div>

                {/* Authentication Form */}

                <div className="auth-card-content">
                    {children}
                </div>

            </section>

            {/* Footer */}

            <footer className="auth-page-footer">
                © {new Date().getFullYear()} WorkSphere
            </footer>

        </main>
    );
}
