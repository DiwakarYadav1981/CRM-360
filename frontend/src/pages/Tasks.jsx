import { useEffect, useState } from "react";
import api from "../api";

const emptyForm = { title: "", description: "", dueDate: "", assignedTo: "" };

const getDueStatus = (task) => {
    if (task.status === "Completed") return "completed";
    if (!task.dueDate) return "upcoming";
    const due = new Date(task.dueDate);
    const today = new Date();
    due.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    if (due < today) return "overdue";
    if (due.getTime() === today.getTime()) return "today";
    return "upcoming";
};

const DUE_LABEL = {
    overdue: (d) => `Overdue · ${d}`,
    today: () => "Due today",
    upcoming: (d) => d ? `Due ${d}` : "No due date",
    completed: () => "Completed",
};

const Tasks = () => {
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [form, setForm] = useState(emptyForm);

    const fetchTasks = async () => {
        const { data } = await api.get("/tasks");
        setTasks(data);
    };
    const fetchUsers = async () => {
        const { data } = await api.get("/users");
        setUsers(data);
    };

    useEffect(() => { fetchTasks(); fetchUsers(); }, []);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        await api.post("/tasks", form);
        setForm(emptyForm);
        fetchTasks();
    };

    const handleComplete = async (id) => { await api.put(`/tasks/${id}/complete`); fetchTasks(); };
    const handleDelete = async (id) => { await api.delete(`/tasks/${id}`); fetchTasks(); };

    const pendingCount = tasks.filter((t) => t.status !== "Completed").length;
    const overdueCount = tasks.filter((t) => getDueStatus(t) === "overdue").length;
    const completedCount = tasks.filter((t) => t.status === "Completed").length;

    return (
        <div className="page">
            <div className="page-header">
                <h2>Tasks</h2>
                <p className="subtitle">{tasks.length} task{tasks.length !== 1 ? "s" : ""} · {pendingCount} pending</p>
            </div>

            <div className="tasks-stat-strip">
                <div className="mini-stat">
                    <div className="num" style={{ color: "var(--ink)" }}>{pendingCount}</div>
                    <div className="lbl">Pending</div>
                </div>
                <div className="mini-stat">
                    <div className="num" style={{ color: "var(--danger)" }}>{overdueCount}</div>
                    <div className="lbl">Overdue</div>
                </div>
                <div className="mini-stat">
                    <div className="num" style={{ color: "#16a34a" }}>{completedCount}</div>
                    <div className="lbl">Completed</div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="task-quick-form">
                <div className="title-row">Add a task</div>
                <div className="fields-row">
                    <input name="title" placeholder="Task title" value={form.title} onChange={handleChange} required />
                    <input name="dueDate" type="date" value={form.dueDate} onChange={handleChange} />
                    <select name="assignedTo" value={form.assignedTo} onChange={handleChange}>
                        <option value="">Assign to...</option>
                        {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
                    </select>
                    <button type="submit" className="btn">Add</button>
                </div>
            </form>

            {tasks.length === 0 ? (
                <div className="empty-state">
                    <div className="emoji">✅</div>
                    <p>No tasks yet — add your first one above.</p>
                </div>
            ) : (
                tasks.map((t) => {
                    const dueStatus = getDueStatus(t);
                    const dueLabel = DUE_LABEL[dueStatus](t.dueDate ? new Date(t.dueDate).toLocaleDateString() : null);
                    const isDone = t.status === "Completed";
                    return (
                        <div key={t._id} className={`task-row ${dueStatus}`}>
                            <button
                                className={`task-checkbox ${isDone ? "done" : ""}`}
                                onClick={() => !isDone && handleComplete(t._id)}
                                title={isDone ? "Completed" : "Mark complete"}
                            >
                                {isDone && <i className="ti ti-check" style={{ fontSize: 13, color: "#fff" }}></i>}
                            </button>

                            <div className="task-body">
                                <div className={`task-title ${isDone ? "strike" : ""}`}>{t.title}</div>
                                <div className="task-assignee">{t.assignedTo?.name ? `Assigned to ${t.assignedTo.name}` : "Unassigned"}</div>
                            </div>

                            <span className={`pill ${dueStatus === "overdue" ? "pill-red" : dueStatus === "today" ? "pill-orange" : dueStatus === "completed" ? "pill-green" : "pill-gray"}`}>
                                {dueLabel}
                            </span>

                            <button className="icon-btn icon-btn-red" onClick={() => handleDelete(t._id)} title="Delete">
                                <i className="ti ti-trash"></i>
                            </button>
                        </div>
                    );
                })
            )}
        </div>
    );
};

export default Tasks;