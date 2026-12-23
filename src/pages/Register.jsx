import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Star } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Register() {

    const { register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        address: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");

        if (
            form.name.trim().length < 20 ||
            form.name.trim().length > 60
        ) {
            return setError(
                "Name must contain 20-60 characters."
            );
        }

        if (
            form.password.length < 8 ||
            form.password.length > 16 ||
            !/[A-Z]/.test(form.password) ||
            !/[^a-zA-Z0-9\s]/.test(form.password)
        ) {
            return setError(
                "Password must be 8-16 characters with an uppercase letter and a special character."
            );
        }

        setLoading(true);

        try {

            await register(form);

            alert("Registration successful. Please login.");

            navigate("/login");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Registration failed."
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

                    <h1>
                        Your opinion<br />
                        matters.
                    </h1>

                    <p>
                        Join our community and help others
                        discover better stores.
                    </p>

                </div>

                <p className="copyright">
                    © 2026 RateHub
                </p>

            </div>

            <div className="auth-form-section">

                <form
                    className="auth-form"
                    onSubmit={handleSubmit}
                >

                    <span className="eyebrow">
                        JOIN OUR COMMUNITY
                    </span>

                    <h2>Create account</h2>

                    <p className="subtitle">
                        Register as a RateHub user.
                    </p>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <label>Full name</label>

                    <input
                        className="form-input"
                        name="name"
                        placeholder="Full name (20-60 characters)"
                        value={form.name}
                        onChange={handleChange}
                        minLength={20}
                        maxLength={60}
                        required
                    />

                    <label>Email address</label>

                    <input
                        className="form-input"
                        name="email"
                        type="email"
                        placeholder="Enter your email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <label>Address</label>

                    <textarea
                        className="form-input"
                        name="address"
                        placeholder="Enter your address"
                        value={form.address}
                        onChange={handleChange}
                        maxLength={400}
                        rows={3}
                        required
                    />

                    <label>Password</label>

                    <input
                        className="form-input"
                        name="password"
                        type="password"
                        placeholder="Create a password"
                        value={form.password}
                        onChange={handleChange}
                        minLength={8}
                        maxLength={16}
                        required
                    />

                    <small className="password-hint">
                        8-16 characters, one uppercase
                        letter and one special character.
                    </small>

                    <button
                        className="primary-btn"
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Creating account..."
                            : "Create Account"
                        }
                    </button>

                    <p className="auth-link">
                        Already have an account?{" "}
                        <Link to="/login">Sign in</Link>
                    </p>

                </form>

            </div>

        </div>
    );
}

export default Register;