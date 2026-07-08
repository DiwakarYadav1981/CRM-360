import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        try {
            await login(email, password);
            navigate("/dashboard");
        } catch (err) {
            setError(err.response?.data?.message || "Login failed");
        }
    };

    return (
        <div className="auth-split">
            <div className="auth-left">
                <div className="logo-badge">
                    <i className="ti ti-building-skyscraper" style={{ fontSize: 22, color: "#fff" }}></i>
                </div>
                <h1>Run your pipeline<br />from one place</h1>
                <p>Track leads, manage customers, and close deals without switching between five spreadsheets.</p>
            </div>
            <div className="auth-right">
                <div className="auth-form-box">
                    <h2>Welcome back</h2>
                    <p className="sub">Log in to your CRM360 workspace.</p>
                    <form onSubmit={handleSubmit}>
                        <input type="email" placeholder="Email" value={email}
                            onChange={(e) => setEmail(e.target.value)} required />
                        <input type="password" placeholder="Password" value={password}
                            onChange={(e) => setPassword(e.target.value)} required />
                        {error && <p className="error-text">{error}</p>}
                        <button type="submit" className="btn" style={{ width: "100%" }}>Log in</button>
                    </form>
                    <p className="switch">No account? <Link to="/register">Register</Link></p>
                </div>
            </div>
        </div>
    );
};

export default Login;