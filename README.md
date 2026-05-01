# GharPayy CRM

A lightweight Lead Management CRM built as an MVP. Capture leads, manage a pipeline, schedule property visits, assign ownership to sales reps, and track performance from a simple dashboard.

---

## Features

- **Lead Management** — Create, edit, and delete leads with fields for name, email, phone, source, property interest, and notes
- **Pipeline View** — Kanban board with 6 stages (New → Contacted → Visit Scheduled → Negotiation → Won → Lost); drag cards or use the dropdown to move leads between stages
- **Visit Scheduling** — Schedule property visits with date/time, location, and notes; visits auto-advance the lead stage
- **Role-Based Access** — Managers see all leads and can reassign ownership; Sales Reps see only their own leads
- **Dashboard** — Conversion rate, leads by stage (bar chart), upcoming visits, and per-rep breakdown (manager only)

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, React Router v6 |
| Backend | Node.js, Express |
| Database | JSON file store (zero native dependencies) |
| Auth | JWT (`jsonwebtoken`) + bcrypt |

---

## Project Structure

```
gharpayy-assignment/
├── backend/
│   ├── db.js          # JSON file database with query helpers
│   ├── middleware.js  # JWT authentication + role guard
│   ├── index.js       # Express app + all API routes
│   ├── seed.js        # Seed script (users, leads, visits)
│   └── .env           # JWT_SECRET and PORT
└── frontend/
    └── src/
        ├── api.js           # All API calls (Axios)
        ├── AuthContext.jsx  # JWT storage + user state
        ├── App.jsx          # Routes + layout shell
        └── pages/
            ├── Login.jsx
            ├── Dashboard.jsx
            ├── Leads.jsx
            ├── Pipeline.jsx
            └── Visits.jsx
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### 1. Clone the repo

```bash
git clone https://github.com/<your-username>/gharpayy-assignment.git
cd gharpayy-assignment
```

### 2. Set up the backend

```bash
cd backend
npm install
node seed.js      # creates data.json with demo data
npm run dev       # starts on http://localhost:3001
```

### 3. Set up the frontend

```bash
cd frontend
npm install
npm run dev       # starts on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Demo Credentials

All accounts use the password: **`password123`**

| Email | Role | Access |
|-------|------|--------|
| manager@crm.com | Manager | All leads, can assign/reassign, can delete |
| alice@crm.com | Sales Rep | Own leads only |
| bob@crm.com | Sales Rep | Own leads only |

---

## API Endpoints

All protected endpoints require `Authorization: Bearer <token>`.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/login` | No | Returns JWT + user object |
| GET | `/api/auth/me` | Yes | Current user profile |
| GET | `/api/users` | Manager | List all users |
| POST | `/api/leads` | Yes | Create a lead |
| GET | `/api/leads` | Yes | List leads (scoped by role) |
| GET | `/api/leads/:id` | Yes | Lead detail + visit history |
| PATCH | `/api/leads/:id` | Yes | Update lead fields / stage / owner |
| DELETE | `/api/leads/:id` | Manager | Delete a lead |
| POST | `/api/visits` | Yes | Schedule a visit |
| GET | `/api/visits` | Yes | List visits (`?upcoming=true`) |
| DELETE | `/api/visits/:id` | Yes | Cancel a visit |
| GET | `/api/dashboard` | Yes | Aggregated stats (scoped by role) |

---

## Environment Variables

`backend/.env`:

```
JWT_SECRET=your_secret_key_here
PORT=3001
```

---

## Scripts

### Backend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with hot reload (`node --watch`) |
| `npm start` | Start in production mode |
| `npm run seed` | Reset and reseed the database |

### Frontend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview the production build |
