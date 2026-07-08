const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ---------- USER ----------
const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true, lowercase: true },
        password: { type: String, required: true },
        role: {
            type: String,
            enum: ["Admin", "Sales Manager", "Sales Executive"],
            default: "Sales Executive",
        },
    },
    { timestamps: true }
);

userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

userSchema.methods.comparePassword = function (entered) {
    return bcrypt.compare(entered, this.password);
};

// ---------- CUSTOMER ----------
const customerSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        email: String,
        phone: String,
        company: String,
        address: String,
        notes: String,
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    },
    { timestamps: true }
);
customerSchema.index({ name: "text", email: "text", company: "text" });

// ---------- LEAD ----------
const leadSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        email: String,
        phone: String,
        source: String,
        status: {
            type: String,
            enum: ["New", "Contacted", "Qualified", "Proposal Sent", "Won", "Lost"],
            default: "New",
        },
        assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        notes: [
            {
                text: String,
                createdAt: { type: Date, default: Date.now },
                createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
            },
        ],
        convertedToCustomer: { type: Boolean, default: false },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    },
    { timestamps: true }
);

// ---------- TASK ----------
const taskSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        description: String,
        dueDate: Date,
        status: {
            type: String,
            enum: ["Pending", "In Progress", "Completed"],
            default: "Pending",
        },
        assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    },
    { timestamps: true }
);

module.exports = {
    User: mongoose.model("User", userSchema),
    Customer: mongoose.model("Customer", customerSchema),
    Lead: mongoose.model("Lead", leadSchema),
    Task: mongoose.model("Task", taskSchema),
};