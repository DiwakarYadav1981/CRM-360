# CRM360 — SaaS CRM Platform

A full-stack Customer Relationship Management platform built with the MERN stack (MongoDB, Express.js, React.js, Node.js). CRM360 helps small sales teams manage customers, track leads through a sales pipeline, assign daily tasks, and monitor business health from a live dashboard — all behind secure, role-based authentication.

## Features

- 🔐 **JWT Authentication** — secure register/login with hashed passwords (bcrypt)
- 👥 **Role-Based Access Control** — Admin, Sales Manager, and Sales Executive roles
- 📇 **Customer Management** — add, edit, delete, and search customer records
- 🎯 **Lead Pipeline** — track leads through New → Contacted → Qualified → Proposal Sent → Won/Lost
- 📝 **Lead Assignment & Notes** — assign leads to team members and log follow-ups
- 🔄 **One-Click Conversion** — turn a won lead directly into a customer
- ✅ **Task Management** — create, assign, and complete tasks with due dates
- 📊 **Live Dashboard** — real-time stats on customers, leads, tasks, and pipeline health

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js (Vite) |
| Backend | Node.js, Express.js |
| Database | MongoDB (Atlas) |
| Auth | JWT + bcrypt |

## Screenshots

### Login
![Login screen](./screenshots/login.png)

### Dashboard
![Dashboard](./screenshots/dashboard.png)

### Leads Pipeline
![Leads](./screenshots/leads.png)

### Customers
![Customers](./screenshots/customers.png)

## Getting Started

### Backend
```bash
cd backend
npm install
cp .env.example .env   # then fill in MONGO_URI and JWT_SECRET
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173/register` to create your first account.

## Project Structure
