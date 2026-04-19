# Company Shelf — VNIT T&P Portal

Full-stack placement experience management system with an Admin Portal and a Public Website.

---

## Repo Structure

```
company-shelf/
│
├── backend/                        ← Node.js + Express API (port 5000)
│   ├── server.js                   # Entry point — mounts all routes
│   ├── db.js                       # JSON file-based data store (logs are APPEND-ONLY)
│   ├── package.json
│   │
│   ├── data/                       # Auto-created on first run — DO NOT edit manually
│   │   ├── companies.json
│   │   ├── experiences.json
│   │   ├── logs.json               # Immutable blockchain-chained audit log
│   │   └── users.json              # Seeded with 3 users on first run
│   │
│   ├── routes/
│   │   ├── auth.js                 # POST /api/auth/login
│   │   ├── companies.js            # GET/POST/PUT/DELETE /api/companies
│   │   ├── experiences.js          # GET/POST/PUT/DELETE /api/experiences
│   │   └── logs.js                 # GET /api/logs  (read-only)
│   │                               # GET /api/logs/verify  (chain integrity check)
│   │
│   ├── middleware/
│   │   └── auth.js                 # Bearer token auth + adminOnly + optionalAuth
│   │
│   └── utils/
│       └── logger.js               # Blockchain SHA-256 chained audit log writer
│
└── frontend/                       ← Static files — open directly in browser
    ├── index.html                  # Admin portal (React via CDN, no build needed)
    ├── website.html                # Public website (vanilla JS)
    └── style.css                   # Shared styles used by index.html
```

---

## Quick Start

### 1. Start the backend
```powershell
cd backend
npm install
node server.js
```
Server starts at `http://localhost:5000`

### 2. Open the frontend
- **Admin Portal**: open `frontend/index.html` in browser
- **Public Website**: open `frontend/website.html` in browser

Both files auto-detect if the backend is running. If not, they fall back to demo mode.

---

## Credentials

| Email | Password | Role | Redirected to |
|-------|----------|------|---------------|
| admin@vnit.ac.in | admin123 | Admin | Admin Portal |
| tnp@vnit.ac.in | tnp123 | Admin | Admin Portal |
| student@vnit.ac.in | student123 | Viewer | Public Website |

---

## API Endpoints

### Auth
- `POST /api/auth/login` → `{ token, user }`

### Companies (public GET, admin-only mutations)
- `GET    /api/companies`
- `POST   /api/companies`       — admin
- `PUT    /api/companies/:id`   — admin, logs `EDIT_COMPANY`
- `DELETE /api/companies/:id`   — admin, logs `DELETE_COMPANY`

### Experiences (public GET, admin-only mutations)
- `GET    /api/experiences?branch=&companyId=&domain=&year=&role=`
- `POST   /api/experiences`       — admin, logs `PUBLISH_EXPERIENCE`
- `PUT    /api/experiences/:id`   — admin, logs `EDIT_EXPERIENCE` (stores before+after)
- `DELETE /api/experiences/:id`   — admin, logs `DELETE_EXPERIENCE`

### Logs (admin read-only, no write API)
- `GET /api/logs`               — returns all logs newest-first
- `GET /api/logs/verify`        — verifies blockchain chain integrity

---

## Blockchain Audit Log

Each log entry is SHA-256 hashed and chained:

```
Hash input (fields joined by \n):
  previousHash
  userEmail
  timestamp
  action
  JSON.stringify(payload)
```

- **First entry** → previousHash = `"0" × 64` (genesis block)
- **Each subsequent entry** → previousHash = hash of the previous entry
- Logs are **append-only** — `db.js` exposes `pushLog()` but no delete/overwrite
- The `/api/logs/verify` endpoint checks every hash in the chain

---

## Features

### Admin Portal (`index.html`)
- **Dashboard** — stats + recent activity
- **Publish Experience** — 2-step: select/create company → fill candidate + dynamic rounds
- **Edit Company** — opens pre-filled modal, logs `EDIT_COMPANY` with before/after
- **Edit Experience** — opens pre-filled modal with all rounds, logs `EDIT_EXPERIENCE`
- **All Entries** — filterable table with view / edit / delete per row
- **Companies** — CRUD table with duplicate detection
- **Audit Logs** — immutable blockchain log table with chain integrity badge, hash columns, expandable JSON payload
- **View Website** button → opens `website.html` in new tab

### Public Website (`website.html`)
- **Hero banner** with live stats (companies, experiences, unique roles)
- **Tentative hiring timeline** — sorted by date, color-coded past/active/upcoming/TBD
- **Search** by company name (also matches role in Experiences view)
- **Filters** — Branch, Domain, Type (intern/placement), CGPA criteria, Passout Year
- **Company cards** — click to see full details + all experiences for that company
- **Experience cards** — click to see full detail modal with all rounds
- **Auto-refresh** every 30 seconds for real-time updates
- **Read-only** — no edit/delete controls exposed
