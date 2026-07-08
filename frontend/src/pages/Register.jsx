import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

const Register = () => {
    const [form, setForm] = useState({ name: "", email: "", password: "", role: "Sales Executive" });
    const [error, setError] = useState("");
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        try {
            await register(form.name, form.email, form.password, form.role);
            navigate("/dashboard");
        } catch (err) {
            setError(err.response?.data?.message || "Registration failed");
        }
    };

    return (
        <div className="auth-split">
            <div className="auth-left">
                <div className="logo-badge">
                    <i className="ti ti-building-skyscraper" style={{ fontSize: 22, color: "#fff" }}></i>
                </div>
                <h1>Join your team's<br />workspace</h1>
                <p>Create your account to start tracking customers, leads, and tasks in one place.</p>
            </div>
            <div className="auth-right">
                <div className="auth-form-box">
                    <h2>Create account</h2>
                    <p className="sub">Set up your CRM360 login.</p>
                    <form onSubmit={handleSubmit}>
                        <input name="name" placeholder="Full name" value={form.name} onChange={handleChange} required />
                        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
                        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required />
                        <select name="role" value={form.role} onChange={handleChange}>
                            <option>Sales Executive</option>
                            <option>Sales Manager</option>
                            <option>Admin</option>
                        </select>
                        {error && <p className="error-text">{error}</p>}
                        <button type="submit" className="btn" style={{ width: "100%" }}>Register</button>
                    </form>
                    <p className="switch">Already have an account? <Link to="/login">Login</Link></p>
                </div>
            </div>
        </div>
    );
};

export default Register;