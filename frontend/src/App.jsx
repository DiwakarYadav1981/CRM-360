import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Leads from "./pages/Leads";
import Tasks from "./pages/Tasks";

const NAV_ITEMS = [
    { to: "/dashboard", label: "Dashboard", icon: "ti-layout-dashboard" },
    { to: "/customers", label: "Customers", icon: "ti-users" },
    { to: "/leads", label: "Leads", icon: "ti-target-arrow" },
    { to: "/tasks", label: "Tasks", icon: "ti-checkbox" },
];

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    if (!user) return null;

    return (
        <aside className="sidebar">
            <div className="brand">
                <span className="logo-badge">
                    <i className="ti ti-building-skyscraper" style={{ fontSize: 15, color: "#fff" }}></i>
                </span>
                CRM360
            </div>

            <nav>
                {NAV_ITEMS.map((item) => (
                    <Link
                        key={item.to}
                        to={item.to}
                        className={location.pathname === item.to ? "active" : ""}
                    >
                        <i className={`ti ${item.icon}`}></i>
                        {item.label}
                    </Link>
                ))}
            </nav>

            <div className="user-box">
                <div className="name">{user.name}</div>
                <div className="role">{user.role}</div>
                <button className="btn btn-danger btn-sm" onClick={() => { logout(); navigate("/login"); }}>
                    Log out
                </button>
            </div>
        </aside>
    );
};

const Private = ({ children }) => {
    const { user } = useAuth();
    return user ? children : <Navigate to="/login" replace />;
};

const Shell = ({ children }) => (
    <div className="app-shell">
        <Sidebar />
        <div className="main-content">{children}</div>
    </div>
);

const App = () => (
    <AuthProvider>
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={<Private><Shell><Dashboard /></Shell></Private>} />
                <Route path="/customers" element={<Private><Shell><Customers /></Shell></Private>} />
                <Route path="/leads" element={<Private><Shell><Leads /></Shell></Private>} />
                <Route path="/tasks" element={<Private><Shell><Tasks /></Shell></Private>} />
                <Route path="*" element={<Navigate to="/dashboard" />} />
            </Routes>
        </BrowserRouter>
    </AuthProvider>
);

export default App;