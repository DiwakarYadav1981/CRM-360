import { useEffect, useState } from "react";
import api from "../api";

const emptyForm = { name: "", email: "", phone: "", company: "", address: "", notes: "" };

const Customers = () => {
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState("");
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    const fetchCustomers = async (q = "") => {
        const { data } = await api.get("/customers", { params: q ? { search: q } : {} });
        setCustomers(data);
    };

    useEffect(() => { fetchCustomers(); }, []);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (editingId) await api.put(`/customers/${editingId}`, form);
        else await api.post("/customers", form);
        setForm(emptyForm);
        setEditingId(null);
        fetchCustomers(search);
    };

    const handleEdit = (c) => { setForm({ ...emptyForm, ...c }); setEditingId(c._id); };
    const handleDelete = async (id) => { await api.delete(`/customers/${id}`); fetchCustomers(search); };
    const handleSearch = (e) => { e.preventDefault(); fetchCustomers(search); };

    return (
        <div className="page">
            <h2>Customers</h2>

            <form onSubmit={handleSearch} style={{ marginBottom: 16, display: "flex", gap: 8 }}>
                <input placeholder="Search by name, email, or company" value={search}
                    onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
                <button type="submit" className="btn btn-outline">Search</button>
            </form>

            <div className="lead-form-wrapper">
                <form onSubmit={handleSubmit} className="form-card" style={{ margin: 0 }}>
                    <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
                    <input name="email" placeholder="Email" value={form.email} onChange={handleChange} />
                    <input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} />
                    <input name="company" placeholder="Company" value={form.company} onChange={handleChange} />
                    <input name="address" placeholder="Address" value={form.address} onChange={handleChange} />
                    <textarea name="notes" placeholder="Notes" value={form.notes} onChange={handleChange} />
                    <button type="submit" className="btn">{editingId ? "Update Customer" : "Add Customer"}</button>
                </form>

                <div className="lead-illustration">
                    <svg viewBox="0 0 420 320" style={{ width: "100%" }}>
                        <line x1="210" y1="160" x2="110" y2="80" stroke="#d8d3ff" strokeWidth="2" />
                        <line x1="210" y1="160" x2="310" y2="80" stroke="#d8d3ff" strokeWidth="2" />
                        <line x1="210" y1="160" x2="90" y2="220" stroke="#d8d3ff" strokeWidth="2" />
                        <line x1="210" y1="160" x2="330" y2="220" stroke="#d8d3ff" strokeWidth="2" />
                        <line x1="210" y1="160" x2="210" y2="260" stroke="#d8d3ff" strokeWidth="2" />
                        <circle cx="210" cy="160" r="34" fill="#7c5cff" />
                        <circle cx="110" cy="80" r="20" fill="#efe9ff" stroke="#7c5cff" strokeWidth="2" />
                        <circle cx="310" cy="80" r="20" fill="#efe9ff" stroke="#7c5cff" strokeWidth="2" />
                        <circle cx="90" cy="220" r="20" fill="#efe9ff" stroke="#7c5cff" strokeWidth="2" />
                        <circle cx="330" cy="220" r="20" fill="#efe9ff" stroke="#7c5cff" strokeWidth="2" />
                        <circle cx="210" cy="260" r="20" fill="#efe9ff" stroke="#7c5cff" strokeWidth="2" />
                        <text x="210" y="20" textAnchor="middle" fontSize="14" fontWeight="500" fill="#1c1f26">Every customer, connected</text>
                        <text x="210" y="300" textAnchor="middle" fontSize="12" fill="#6b6f78">A single hub for all your relationships</text>
                    </svg>
                </div>
            </div>

            <table>
                <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Company</th><th>Actions</th></tr></thead>
                <tbody>
                    {customers.map((c) => (
                        <tr key={c._id}>
                            <td>{c.name}</td><td>{c.email}</td><td>{c.phone}</td><td>{c.company}</td>
                            <td style={{ display: "flex", gap: 8 }}>
                                <button className="btn btn-outline btn-sm" onClick={() => handleEdit(c)}>Edit</button>
                                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c._id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Customers;