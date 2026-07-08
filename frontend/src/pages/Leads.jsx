import { useEffect, useState } from "react";
import api from "../api";

const emptyForm = { name: "", email: "", phone: "", source: "" };
const STAGES = ["New", "Contacted", "Qualified", "Proposal Sent", "Won", "Lost"];
const PILL_CLASS = {
    New: "pill-blue", Contacted: "pill-blue", Qualified: "pill-orange",
    "Proposal Sent": "pill-orange", Won: "pill-green", Lost: "pill-red",
};

const initials = (name) => name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

const Leads = () => {
    const [leads, setLeads] = useState([]);
    const [users, setUsers] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [noteText, setNoteText] = useState({});

    const fetchLeads = async () => {
        const { data } = await api.get("/leads");
        setLeads(data);
    };
    const fetchUsers = async () => {
        const { data } = await api.get("/users");
        setUsers(data);
    };

    useEffect(() => { fetchLeads(); fetchUsers(); }, []);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        await api.post("/leads", form);
        setForm(emptyForm);
        fetchLeads();
    };

    const handleStatusChange = async (id, status) => { await api.put(`/leads/${id}`, { status }); fetchLeads(); };
    const handleAssign = async (id, assignedTo) => { await api.put(`/leads/${id}`, { assignedTo }); fetchLeads(); };
    const handleConvert = async (id) => { await api.post(`/leads/${id}/convert`); fetchLeads(); };
    const handleDelete = async (id) => { await api.delete(`/leads/${id}`); fetchLeads(); };

    const handleAddNote = async (id) => {
        const text = noteText[id];
        if (!text) return;
        await api.post(`/leads/${id}/notes`, { text });
        setNoteText({ ...noteText, [id]: "" });
        fetchLeads();
    };

    return (
        <div className="page">
            <div className="page-header">
                <h2>Leads</h2>
                <p className="subtitle">{leads.length} lead{leads.length !== 1 ? "s" : ""} in your pipeline.</p>
            </div>

            <form onSubmit={handleSubmit} className="form-card">
                <input name="name" placeholder="Lead name" value={form.name} onChange={handleChange} required />
                <input name="email" placeholder="Email" value={form.email} onChange={handleChange} />
                <input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} />
                <input name="source" placeholder="Source (Website, Referral...)" value={form.source} onChange={handleChange} />
                <button type="submit" className="btn">Add Lead</button>
            </form>

            {leads.length === 0 && (
                <div className="empty-state">
                    <div className="emoji">🎯</div>
                    <p>No leads yet — add your first one above.</p>
                </div>
            )}

            {leads.map((l) => (
                <div key={l._id} className="lead-card-v2">
                    <div className="row-top">
                        <div className="lead-info">
                            <div className="avatar">{initials(l.name)}</div>
                            <div>
                                <div className="name">{l.name}</div>
                                <div className="meta">{l.email || "No email"} · {l.source || "No source"}</div>
                            </div>
                        </div>

                        <div className="lead-controls">
                            <span className={`pill ${PILL_CLASS[l.status]}`}>{l.status}</span>
                            <select value={l.status} onChange={(e) => handleStatusChange(l._id, e.target.value)}>
                                {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                            <select value={l.assignedTo?._id || ""} onChange={(e) => handleAssign(l._id, e.target.value)}>
                                <option value="">Unassigned</option>
                                {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
                            </select>
                            {!l.convertedToCustomer && (
                                <button className="btn btn-sm" onClick={() => handleConvert(l._id)}>Convert</button>
                            )}
                            <button className="icon-btn icon-btn-red" onClick={() => handleDelete(l._id)} title="Delete">
                                <i className="ti ti-trash"></i>
                            </button>
                        </div>
                    </div>

                    <div className="notes-section">
                        <span className="notes-label">Notes / Follow-ups</span>
                        {(!l.notes || l.notes.length === 0) ? (
                            <p className="notes-empty">No notes yet — add the first follow-up.</p>
                        ) : (
                            <ul style={{ margin: "6px 0", paddingLeft: 18, fontSize: 13, color: "var(--text-muted)" }}>
                                {l.notes.map((n, i) => <li key={i}>{n.text}</li>)}
                            </ul>
                        )}
                        <div className="notes-add">
                            <input
                                placeholder="Add a follow-up note..."
                                value={noteText[l._id] || ""}
                                onChange={(e) => setNoteText({ ...noteText, [l._id]: e.target.value })}
                            />
                            <button className="btn btn-outline btn-sm" onClick={() => handleAddNote(l._id)}>Add</button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Leads;