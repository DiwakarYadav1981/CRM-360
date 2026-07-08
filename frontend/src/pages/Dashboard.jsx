import { useEffect, useState } from "react";
import api from "../api";

const STAT_CONFIG = [
    { key: "totalCustomers", label: "Customers", icon: "ti-users", bg: "#efe9ff", color: "#7c5cff" },
    { key: "activeLeads", label: "Active leads", icon: "ti-target-arrow", bg: "#fff4e6", color: "#e8823a" },
    { key: "pendingTasks", label: "Pending tasks", icon: "ti-checkbox", bg: "#e6f7ec", color: "#0f7a3d" },
    { key: "closedDeals", label: "Closed deals", icon: "ti-trophy", bg: "#eef2ff", color: "#4356e0" },
];

const STAGE_ORDER = ["New", "Contacted", "Qualified", "Proposal Sent", "Won", "Lost"];
const STAGE_COLOR = {
    New: "#4356e0", Contacted: "#4356e0", Qualified: "#e8823a",
    "Proposal Sent": "#e8823a", Won: "#16a34a", Lost: "#e24b4a",
};

const Dashboard = () => {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        api.get("/dashboard").then(({ data }) => setStats(data));
    }, []);

    if (!stats) return <p className="page">Loading dashboard...</p>;

    const countByStage = {};
    stats.salesOverview.forEach((s) => { countByStage[s._id] = s.count; });
    const totalLeads = Math.max(1, STAGE_ORDER.reduce((sum, s) => sum + (countByStage[s] || 0), 0));
    return (
        <div className="page">
            <div className="dash-banner">
                <div className="greeting">Good day, {JSON.parse(localStorage.getItem("user"))?.name || "there"} 👋</div>
                <div className="greeting-sub">Here's a quick look at your CRM today.</div>
            </div>

            <div className="stat-grid">
                {STAT_CONFIG.map((s) => (
                    <div key={s.key} className="stat-card-v2">
                        <div className="icon-box" style={{ background: s.bg }}>
                            <i className={`ti ${s.icon}`} style={{ fontSize: 16, color: s.color }}></i>
                        </div>
                        <div className="value">{stats[s.key]}</div>
                        <div className="label">{s.label}</div>
                    </div>
                ))}
            </div>

            <div className="card">
                <h3 style={{ marginTop: 0, marginBottom: 16, fontSize: 14 }}>Sales pipeline overview</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {STAGE_ORDER.map((stage) => {
                        const count = countByStage[stage] || 0;
                        const widthPct = (count / totalLeads) * 100;
                        return (
                            <div key={stage} className="pipeline-row">
                                <span className="stage-name">{stage}</span>
                                <div className="bar-track">
                                    <div
                                        className="bar-fill"
                                        style={{ width: `${widthPct}%`, background: STAGE_COLOR[stage] }}
                                    ></div>
                                </div>
                                <span className="stage-count">{count}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;