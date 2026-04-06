# Vi-Notes

**Vi-Notes** is an authenticity verification platform designed to distinguish genuine human-written content from AI-generated or AI-assisted text. The system analyzes **writing behavior** alongside **statistical and linguistic characteristics** to establish reliable authorship verification.

---

## Motivation

With the widespread availability of AI writing tools, verifying true human authorship has become increasingly challenging. Most existing detection methods rely primarily on textual analysis, which can be inconsistent and easy to bypass.

Vi-Notes approaches this problem by combining:
- Behavioral signals from the writing process
- Statistical analysis of the written content
- Correlation between how content is written and what is written

---

## Core Idea

Human writing naturally includes variable typing speeds, pauses during thinking, revisions during idea formation, and a relationship between content complexity and editing frequency. AI-generated or pasted text often lacks these behavioral signatures. Vi-Notes captures and analyzes these characteristics to assess authorship authenticity.

---

## Implemented Features

### Feature #1 — Basic Writing Editor
A clean, distraction-free textarea built with React and TypeScript. Displays live character and word count. Sessions are named before writing begins via a title modal. Supports discard and save actions.

### Feature #2 — User Login & Registration
JWT-based authentication with email and password. Includes registration with password confirmation, login, logout, update password, and full account deletion (which also deletes all associated sessions). Passwords are hashed using bcrypt.

### Feature #3 — Keystroke Timing Capture
Records time intervals between key presses in real time. Computes average typing speed in characters per minute (cpm), total keystrokes, and number of long pauses (gaps over 1 second). Raw key content is never stored — only timing metadata.

### Feature #4 — Paste Detection
Detects every paste event in the editor. Records the timestamp, character count of the pasted content, and a short preview. Paste events are displayed live in the monitoring sidebar and saved with the session.

### Feature #5 — Save Writing Session Data
Saves the full session to MongoDB including the written text, session title, keystroke stats, paste count, paste events, and keystroke intervals. Sessions are linked to the authenticated user and displayed on the home dashboard with search functionality.

---

## Bonus Features (beyond the feature requests)

- **Dark / Light mode** toggle, persisted in localStorage
- **Session detail view** — click any past session to see full text, metadata stats, and paste timeline
- **Search** — filter sessions by title or content
- **Account settings modal** — update password or delete account from within the app
- **Live monitoring sidebar** — real-time keystroke stats and paste events while writing

---

## Tech Stack

**Frontend:** React, TypeScript, Vite  
**Backend:** Node.js, Express.js, TypeScript  
**Database:** MongoDB via Mongoose  
**Auth:** JWT + bcrypt  

---

## Getting Started

### Prerequisites
- Node.js
- A MongoDB URI (e.g. MongoDB Atlas)

### Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Fill in MONGO_URI and JWT_SECRET in .env
npm run dev
```

### Frontend Setup
```bash
cd client
npm install
npm run dev
```

---

## Environment Variables

Create a `.env` inside `server/` based on `.env.example`:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

---

## Privacy & Ethics

- No raw keystroke content is ever stored
- Only timing, frequency, and structural metadata is collected
- Passwords are hashed and never stored in plain text
- Monitoring is limited strictly to active writing sessions

---

## License

This project is licensed under the MIT License.