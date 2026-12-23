import { useState } from "react";
import api from "../services/api";

function ChangePassword() {

    const [form, setForm] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [message, setMessage] = useState("");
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
        setMessage("");

        if (form.newPassword !== form.confirmPassword) {
            return setError("Passwords do not match.");
        }

        if (
            form.newPassword.length < 8 ||
            form.newPassword.length > 16 ||
            !/[A-Z]/.test(form.newPassword) ||
            !/[^a-zA-Z0-9\s]/.test(form.newPassword)
        ) {
            return setError(
                "Password must be 8-16 characters with an uppercase letter and a special character."
            );
        }

        setLoading(true);

        try {

            const response = await api.put(
                "/auth/change-password",
                {
                    oldPassword: form.oldPassword,
                    newPassword: form.newPassword
                }
            );

            setMessage(
                response.data.message ||
                "Password changed successfully."
            );

            setForm({
                oldPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to change password."
            );

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="dashboard-panel form-panel">

            <h2>Change Password</h2>

            <p className="muted">
                Update your account password securely.
            </p>

            {message && (
                <div className="success-message">
                    {message}
                </div>
            )}

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>

                <label>Current Password</label>

                <input
                    className="form-input"
                    type="password"
                    name="oldPassword"
                    value={form.oldPassword}
                    onChange={handleChange}
                    required
                />

                <label>New Password</label>

                <input
                    className="form-input"
                    type="password"
                    name="newPassword"
                    value={form.newPassword}
                    onChange={handleChange}
                    required
                />

                <label>Confirm Password</label>

                <input
                    className="form-input"
                    type="password"
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                />

                <button
                    className="primary-btn"
                    disabled={loading}
                >
                    {loading ? "Updating..." : "Update Password"}
                </button>

            </form>

        </div>
    );
}

export default ChangePassword;