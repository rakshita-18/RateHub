import { useState } from "react";

import {
    Link,
    useNavigate,
    Navigate
} from "react-router-dom";

import {
    Star,
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Login() {

    const { login, user } = useAuth();

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (user) {
        return <Navigate to={`/${user.role}`} replace />;
    }

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setLoading(true);

        try {

            const loggedUser = await login(
                email,
                password
            );

            navigate(`/${loggedUser.role}`);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to login. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="auth-container">

            <div className="auth-banner">

                <div className="brand">
                    <Star fill="#fbbf24" color="#fbbf24" />
                    RateHub
                </div>

                <div className="banner-content">

                    <div className="banner-stars">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                                key={star}
                                fill="#fbbf24"
                                color="#fbbf24"
                            />
                        ))}
                    </div>

                    <h1>
                        Discover.<br />
                        Rate.<br />
                        Connect.
                    </h1>

                    <p>
                        Discover trusted stores and share
                        your experiences with the community.
                    </p>

                    <div className="secure-text">
                        <ShieldCheck size={20} />
                        Secure role-based platform
                    </div>

                </div>

                <p className="copyright">
                    © 2026 RateHub. All rights reserved.
                </p>

            </div>

            <div className="auth-form-section">

                <form
                    className="auth-form"
                    onSubmit={handleSubmit}
                >

                    <span className="eyebrow">
                        WELCOME TO RATEHUB
                    </span>

                    <h2>Welcome back</h2>

                    <p className="subtitle">
                        Sign in to access your dashboard.
                    </p>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <label>Email address</label>

                    <div className="input-group">

                        <Mail size={19} />

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            required
                        />

                    </div>

                    <label>Password</label>

                    <div className="input-group">

                        <Lock size={19} />

                        <input
                            type={
                                showPassword
                                    ? "text"
                                    : "password"
                            }
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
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
                                setShowPassword(!showPassword)
                            }
                        >
                            {showPassword
                                ? <EyeOff size={19} />
                                : <Eye size={19} />
                            }
                        </button>

                    </div>

                    <button
                        className="primary-btn"
                        type="submit"
                        disabled={loading}
                    >

                        {loading
                            ? "Signing in..."
                            : "Sign In"
                        }

                        <ArrowRight size={18} />

                    </button>

                    <p className="auth-link">
                        Don't have an account?{" "}
                        <Link to="/register">
                            Create account
                        </Link>
                    </p>

                </form>

            </div>

        </div>
    );
}

export default Login;