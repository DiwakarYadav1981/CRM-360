require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { User, Customer, Lead, Task } = require("./models");
const { protect, authorize } = require("./middleware");

const app = express();
app.use(cors());
app.use(express.json());

// ---------- DATABASE ----------
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.error("MongoDB error:", err.message));

const generateToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// AUTH ROUTES

app.post("/api/auth/register", async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const exists = await User.findOne({ email });
        if (exists) return res.status(400).json({ message: "Email already registered" });

        const user = await User.create({ name, email, password, role });
        res.status(201).json({
            _id: user._id, name: user.name, email: user.email, role: user.role,
            token: generateToken(user._id),
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        res.json({
            _id: user._id, name: user.name, email: user.email, role: user.role,
            token: generateToken(user._id),
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// USERS ROUTE (needed so we can build "assign to" dropdowns)

app.get("/api/users", protect, async (req, res) => {
    const users = await User.find().select("name email role");
    res.json(users);
});

// CUSTOMER ROUTES

app.get("/api/customers", protect, async (req, res) => {
    const { search } = req.query;
    const query = search ? { $text: { $search: search } } : {};
    const customers = await Customer.find(query).sort({ createdAt: -1 });
    res.json(customers);
});

app.post("/api/customers", protect, async (req, res) => {
    const customer = await Customer.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(customer);
});

app.put("/api/customers/:id", protect, async (req, res) => {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(customer);
});

app.delete("/api/customers/:id", protect, authorize("Admin", "Sales Manager"), async (req, res) => {
    await Customer.findByIdAndDelete(req.params.id);
    res.json({ message: "Customer deleted" });
});
// LEAD ROUTES

app.get("/api/leads", protect, async (req, res) => {
    const { status } = req.query;
    const query = status ? { status } : {};
    const leads = await Lead.find(query)
        .populate("assignedTo", "name email")
        .sort({ createdAt: -1 });
    res.json(leads);
});

app.post("/api/leads", protect, async (req, res) => {
    const lead = await Lead.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(lead);
});

app.put("/api/leads/:id", protect, async (req, res) => {
    const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true })
        .populate("assignedTo", "name email");
    res.json(lead);
});
// add a follow-up note to a lead
app.post("/api/leads/:id/notes", protect, async (req, res) => {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    lead.notes.push({ text: req.body.text, createdBy: req.user._id });
    await lead.save();
    res.json(lead);
});

app.post("/api/leads/:id/convert", protect, async (req, res) => {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    if (lead.convertedToCustomer) return res.status(400).json({ message: "Already converted" });

    const customer = await Customer.create({
        name: lead.name, email: lead.email, phone: lead.phone,
        notes: `Converted from lead. Source: ${lead.source || "N/A"}`,
        createdBy: req.user._id,
    });
    lead.convertedToCustomer = true;
    lead.status = "Won";
    await lead.save();
    res.json({ message: "Converted", customer });
});

app.delete("/api/leads/:id", protect, authorize("Admin", "Sales Manager"), async (req, res) => {
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ message: "Lead deleted" });
});

// TASK ROUTES

app.get("/api/tasks", protect, async (req, res) => {
    const tasks = await Task.find().populate("assignedTo", "name email").sort({ dueDate: 1 });
    res.json(tasks);
});

app.post("/api/tasks", protect, async (req, res) => {
    const task = await Task.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(task);
});

app.put("/api/tasks/:id/complete", protect, async (req, res) => {
    const task = await Task.findByIdAndUpdate(req.params.id, { status: "Completed" }, { new: true });
    res.json(task);
});

app.delete("/api/tasks/:id", protect, async (req, res) => {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: "Task deleted" });
});
// DASHBOARD ROUTE
app.get("/api/dashboard", protect, async (req, res) => {
    const totalCustomers = await Customer.countDocuments();
    const activeLeads = await Lead.countDocuments({ status: { $nin: ["Won", "Lost"] } });
    const pendingTasks = await Task.countDocuments({ status: { $ne: "Completed" } });
    const closedDeals = await Lead.countDocuments({ status: "Won" });
    const salesOverview = await Lead.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    res.json({ totalCustomers, activeLeads, pendingTasks, closedDeals, salesOverview });
});
// ---------- START SERVER ----------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));