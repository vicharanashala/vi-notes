# Implementation Guide - Vi-Notes MERN Stack

This document describes the working implementation of Vi-Notes based on the MERN stack (MongoDB, Express, React, Node.js).

## Status: ✅ Fully Functional MERN Implementation

Complete implementation of Issues #1, #2, #4, #5 with a privacy-first approach to paste detection and session management.

---

## Implemented Features

###  Issue #2: User Authentication

**Endpoint:** `POST /api/auth/register`, `POST /api/auth/login`

- Email/password registration and login
- Passwords hashed with bcryptjs (10 salt rounds)
- JWT tokens with 7-day expiration
- Protected routes using JWT middleware

**Files:**
- `backend/models/User.js` - User schema
- `backend/controllers/authController.js` - Auth logic
- `backend/routes/auth.js` - Auth endpoints
- `backend/middleware/auth.js` - JWT verification
- `frontend/hooks/useAuth.js` - Auth state management
- `frontend/components/Login.jsx` - UI

###  Issue #5: Session Management

**Endpoints:**
- `POST /api/sessions` - Create session
- `GET /api/sessions` - List user's sessions
- `GET /api/sessions/:id` - Retrieve session with paste events
- `PUT /api/sessions/:id` - Update session content
- `DELETE /api/sessions/:id` - Delete session

- Sessions linked to authenticated users
- User-scoped queries (users cannot see other users' sessions)
- Auto-save on frontend (every 3 seconds)
- MongoDB persistence

**Files:**
- `backend/models/Session.js` - Session + PasteEvent schemas
- `backend/controllers/sessionController.js` - CRUD logic
- `backend/routes/sessions.js` - Session endpoints
- `frontend/components/EditorPage.jsx` - Session management UI
- `frontend/services/api.js` - API client

###  Issue #1: Writing Editor

**Features:**
- Simple textarea-based editor (distraction-free)
- Real-time word and character count
- Auto-save with visual status indicator
- Session sidebar with create/delete/switch operations
- Paste detection ready

**Files:**
- `frontend/components/Editor.jsx` - Editor component
- `frontend/components/EditorPage.jsx` - Authenticated page layout
- `frontend/styles/Editor.css` - Editor styling
- `frontend/styles/EditorPage.css` - Layout styling

###  Issue #4: Paste Detection (Privacy-First)

**Endpoint:** `POST /api/sessions/:sessionId/paste-events`

**What is Recorded:**
```json
{
  "timestamp": "2024-12-20T10:30:00.000Z",
  "characterCount": 150,
  "position": 25
}
```

**What is NOT Recorded:**
- ❌ The actual pasted text
- ❌ Clipboard content
- ❌ Any user content (only metadata)

**Features:**
- Detects paste events via `onPaste` event listener
- Records metadata: timestamp, character count, position
- Displays feedback: "✓ Paste detected: 150 characters"
- Stores in session.pasteEvents array
- Never logs or stores the pasted content

**Files:**
- `frontend/hooks/usePasteDetector.js` - Paste detection logic
- `backend/controllers/sessionController.js` - `recordPasteEvent` function
- `backend/routes/sessions.js` - Paste event endpoint
- `backend/models/Session.js` - PasteEvent schema

---

## Tech Stack

### Backend (Node.js + Express)

**Dependencies:**
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT authentication
- `cors` - Cross-origin requests
- `helmet` - Security headers
- `express-validator` - Input validation
- `dotenv` - Environment variables

**Port:** 5000  
**Environment:** `NODE_ENV=development` (from `.env`)

### Frontend (React)

**Dependencies:**
- `react` - UI library
- `react-router-dom` - Routing
- `axios` - HTTP client

**Port:** 3000  
**Dev Server:** Vite (fast HMR)

### Database (MongoDB)

**MongoDB:**
- Local instance or Docker container
- Default URI: `mongodb://localhost:27017/vi-notes`
- Collections: `users`, `sessions`

**Docker Setup:**
```bash
docker-compose up -d
```

---

## Getting Started

### 1. Prerequisites

```bash
# Check Node.js version (require v18+)
node --version

# Install Docker (for MongoDB)
# macOS: brew install docker
# Windows: Download Docker Desktop
# Linux: Follow Docker documentation
```

### 2. Clone & Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/vi-notes.git
cd vi-notes

# Checkout feature branch
git checkout feature/full-stack-editor-paste-detection
```

### 3. MongoDB Setup

```bash
# Using Docker (recommended)
docker-compose up -d

# Or: Install MongoDB locally
# https://www.mongodb.com/try/download/community
```

### 4. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Verify .env file
cat .env
# Shows: MONGODB_URI, JWT_SECRET, PORT=5000

# Start development server (auto-reloads)
npm run dev
```

Backend should be running on `http://localhost:5000`

Check health:
```bash
curl http://localhost:5000/api/health
# Response: {"status":"Server is running"}
```

### 5. Frontend Setup (New Terminal)

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend should be running on `http://localhost:3000`

---

## Testing the Implementation

### Test Flow

1. **Open Browser:** http://localhost:3000

2. **Register New User:**
   - Click "Sign Up"
   - Enter email: `test@example.com`
   - Enter password: `password123`
   - Click "Sign Up" button
   - Should redirect to editor

3. **Create Writing Session:**
   - Click "+ New Session" in sidebar
   - New session appears in session list

4. **Write Content:**
   - Type some text in the textarea
   - Observe:
     - Word count updates
     - Character count updates
     - Save status changes (Saving... → Saved)

5. **Test Paste Detection:**
   - Copy text from another app/webpage (e.g., "Lorem ipsum dolor sit amet")
   - Paste in the editor
   - Observe:
     - Paste event recorded
     - Green notification appears: "✓ Paste detected: X characters"
     - Notification disappears after 3 seconds

6. **Verify Data Persistence:**
   - Refresh the page (F5)
   - Login again
   - Session list still shows your sessions
   - Content is preserved

7. **Test User Isolation:**
   - Register another user (logout, then sign up)
   - Create session with this user
   - Users cannot see each other's sessions

### Verification: No Pasted Text Stored

**Check MongoDB directly:**

```bash
# Connect to MongoDB
mongo

# Select database
use vi-notes

# Query sessions
db.sessions.findOne()

# Look for pasteEvents:
# ✅ Should see: timestamp, characterCount, position
# ❌ Should NOT see: any pastedText, content, or raw data fields
```

Example valid storage:
```json
{
  "_id": ObjectId("..."),
  "userId": ObjectId("..."),
  "content": "This is my writing...",
  "pasteEvents": [
    {
      "_id": ObjectId("..."),
      "timestamp": ISODate("2024-12-20T10:30:00Z"),
      "characterCount": 150,
      "position": 25
    }
  ]
}
```

---

## API Testing

### Using cURL

**Register:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "test@example.com"
  }
}
```

**Create Session (using token):**
```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X POST http://localhost:5000/api/sessions \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "content": ""
  }'
```

**Record Paste Event:**
```bash
SESSION_ID="507f1f77bcf86cd799439012"

curl -X POST http://localhost:5000/api/sessions/$SESSION_ID/paste-events \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "characterCount": 150,
    "position": 25
  }'
```

See [API.md](./API.md) for complete endpoint documentation.

---

## Code Overview

### Frontend Architecture

```
frontend/
├── App.jsx                          # Main app with routing
├── main.jsx                         # React entry
├── context/
│   └── AuthContext.jsx             # Global auth state
├── hooks/
│   ├── useAuth.js                  # Auth logic
│   └── usePasteDetector.js        # Paste event detection
├── services/
│   └── api.js                      # Axios API client with JWT
├── components/
│   ├── Login.jsx                   # Registration/Login UI
│   ├── EditorPage.jsx             # Main app layout
│   ├── Editor.jsx                 # Text editor with paste detection
│   ├── PrivateRoute.jsx           # Route protection
└── styles/
    ├── Auth.css
    ├── Editor.css
    └── EditorPage.css

Key Flow:
1. User accesses /login (public route)
2. Registers or logs in → JWT token stored
3. Navigates to /editor (private route → PrivateRoute check)
4. EditorPage loads sessions list
5. Editor component with usePasteDetector hook
6. onPaste event → usePasteDetector logic
7. Calls api.recordPasteEvent() with metadata only
8. Backend validates JWT, saves to MongoDB
```

### Backend Architecture

```
backend/
├── server.js                        # Express app setup
├── models/
│   ├── User.js                     # User schema + password hashing
│   └── Session.js                  # Session + PasteEvent schemas
├── routes/
│   ├── auth.js                     # POST /register, /login
│   └── sessions.js                 # CRUD + /paste-events
├── controllers/
│   ├── authController.js           # Register/login logic
│   └── sessionController.js        # Session CRUD + paste recording
├── middleware/
│   └── auth.js                     # JWT protection decorator
├── config/
│   └── db.js                       # MongoDB connection

Key Flow:
1. Request comes to Express (e.g., POST /api/sessions)
2. Router directs to sessions.js
3. Middleware: protect() checks JWT token
4. If valid: req.userId set from token
5. Controller: (e.g., createSession) uses req.userId
6. Mongoose: Save to MongoDB with userId foreign key
7. Response sent back to frontend
```

### Data Model

**User Schema:**
```javascript
{
  _id: ObjectId,
  email: String (unique),
  password: String (hashed),
  createdAt: Date,
  updatedAt: Date
}
```

**Session Schema:**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (FK → User),
  content: String,
  pasteEvents: [
    {
      _id: ObjectId,
      timestamp: Date,
      characterCount: Number,
      position: Number
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

---

## Privacy Implementation

### Paste Detection - Privacy Verification

**usePasteDetector Hook (Frontend):**
```javascript
const pastedText = e.clipboardData?.getData('text/plain')  // Get text from clipboard
const characterCount = pastedText.length                    // Extract ONLY count

// Record ONLY metadata
const pasteEventMetadata = {
  timestamp: Date.now(),
  characterCount,          // Number of characters, NOT the text
  position: e.target.selectionStart
}

// Send to backend - NO TEXT sent
await sessionAPI.recordPasteEvent(sessionId, pasteEventMetadata)

// pastedText is NOT sent to backend
// pastedText is NOT stored anywhere
// pastedText is used only temporarily to count characters
```

**Backend Validation:**
- Endpoint receives only: `characterCount`, `position`, `timestamp`
- No text fields accepted in request validation
- Database stores only metadata fields
- No logging of request body (which might contain text)

### User Isolation

**Backend Query Protection:**
```javascript
// Get current user's sessions only
const sessions = await Session.find({ userId: req.userId })

// When updating, verify ownership
if (session.userId.toString() !== req.userId) {
  return res.status(403).json({ message: 'Not authorized' })
}
```

**Frontend Protection:**
- JWT tokens stored in localStorage
- Automatically attached to all API requests
- Backend validates ownership on every operation

---

## Common Issues & Solutions

### Issue: Cannot connect to MongoDB

**Solution:**
```bash
# Check if Docker is running
docker ps | grep vi-notes-mongodb

# If not running, start it
docker-compose up -d

# Verify connection
mongo --eval "db.adminCommand('ping')"
```

### Issue: Port 5000 or 3000 already in use

**Solution:**
```bash
# Change backend port in backend/.env
PORT=5001

# Change frontend port in frontend/vite.config.js
server: { port: 3001 }
```

### Issue: "Cannot find module 'express'"

**Solution:**
```bash
cd backend
npm install
```

### Issue: Frontend shows "Failed to load sessions"

**Solution:**
1. Check backend is running: `curl http://localhost:5000/api/health`
2. Check browser console for errors (F12)
3. Verify JWT token in localStorage (DevTools → Application)
4. Check CORS configured properly in Express

---

## Next Steps

1. **Deploy:** Setup Docker containers for production
2. **Keystroke Timing (Issue #3):** Add keystroke metadata capture
3. **ML Analysis:** Implement authenticity scoring
4. **UI Enhancements:** Better styling and UX
5. **Testing:** Unit tests for controllers, integration tests for API

---

## References

- [SETUP.md](./SETUP.md) - Development environment setup
- [API.md](./API.md) - Complete API documentation
- [PRIVACY.md](./PRIVACY.md) - Privacy & security details
- [MongoDB Docs](https://docs.mongodb.com/)
- [Express.js Docs](https://expressjs.com/)
- [React Docs](https://react.dev/)

