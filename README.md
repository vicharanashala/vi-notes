# Vi-Notes — Phase 1: Auth

Registration + Login with full MERN stack. Dark editorial UI, JWT auth, MongoDB, React + TypeScript.

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 18+ | https://nodejs.org |
| MongoDB | 7+ | https://www.mongodb.com/try/download/community |
| npm | 9+ | comes with Node |

---

## Quick Start (3 steps)

### Step 1 — Install dependencies

```bash
# From the root vi-notes/ folder:
npm install          # installs concurrently
npm run install:all  # installs server + client deps
```

### Step 2 — Configure the server environment

```bash
cd server
cp .env.example .env
```

Open `server/.env` and set:

```
MONGO_URI=mongodb://localhost:27017/vi-notes
JWT_SECRET=pick_any_long_random_string_here
```

> Make sure MongoDB is running locally (`mongod` or MongoDB Compass).

### Step 3 — Start both servers

```bash
# From root vi-notes/ folder:
npm run dev
```

This starts:
- **Backend** → http://localhost:5000
- **Frontend** → http://localhost:5173

---

## What's included

```
vi-notes/
├── client/                  # React + TypeScript (Vite)
│   └── src/
│       ├── api/
│       │   ├── axios.ts     # Axios instance with JWT interceptors
│       │   └── auth.ts      # register / login / logout / getMe
│       ├── components/
│       │   ├── ProtectedRoute.tsx   # Redirects to /login if not authed
│       │   └── GuestRoute.tsx       # Redirects to /dashboard if authed
│       ├── hooks/
│       │   └── useAuth.ts   # register/login/logout with error handling
│       ├── pages/
│       │   ├── Register.tsx # Registration form + password strength
│       │   ├── Login.tsx    # Login form + show/hide password
│       │   └── Dashboard.tsx# Protected page shown after login
│       ├── store/
│       │   └── authStore.ts # Zustand global auth state
│       ├── App.tsx          # Router + route protection
│       ├── main.tsx         # React entry
│       └── index.css        # Full dark theme design system
│
└── server/                  # Node.js + Express
    ├── config/
    │   └── db.js            # MongoDB connection
    ├── middleware/
    │   └── auth.js          # JWT protect middleware
    ├── models/
    │   └── User.js          # Mongoose schema + password hashing
    ├── routes/
    │   └── auth.js          # POST /register, POST /login, GET /me, POST /logout
    └── index.js             # Express app entry
```

---

## API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | No | Create new account |
| POST | `/api/auth/login` | No | Login, get JWT |
| GET | `/api/auth/me` | Yes (Bearer) | Get current user |
| POST | `/api/auth/logout` | Yes (Bearer) | Logout |
| GET | `/api/health` | No | Server health check |

### Example: Register

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex","email":"alex@test.com","password":"Test1234"}'
```

### Example: Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alex@test.com","password":"Test1234"}'
```

---

## Security features built in

- Passwords hashed with **bcrypt** (12 rounds)
- **JWT** tokens (7 day expiry, signed with secret)
- Rate limiting: **10 requests / 15 min** on auth routes
- Input validation with **express-validator**
- Password never returned in any API response (`select: false`)
- Generic error messages to prevent user enumeration
- CORS locked to client origin

---

## Password rules

- Minimum 8 characters
- Must contain uppercase letter (A-Z)
- Must contain lowercase letter (a-z)
- Must contain a number (0-9)

---

## Running servers separately

```bash
# Server only
npm run dev:server

# Client only
npm run dev:client
```

---

## Next steps (Phase 2)

- Keystroke metadata capture engine
- Writing session lifecycle (start / pause / end)
- IndexedDB local buffer + API flush
- Paste detection heuristics
