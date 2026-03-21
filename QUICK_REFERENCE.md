# 📖 Quick Reference Guide

## Project: Vi-Notes - Authenticity Verification Platform

A full-stack application that detects AI-generated content using keystroke dynamics and statistical analysis.

---

## 🗂️ File Navigation Guide

### Documentation Files
| File | Purpose |
|------|---------|
| [README.md](README.md) | Project overview, features, and architecture |
| [SETUP_GUIDE.md](SETUP_GUIDE.md) | Step-by-step setup instructions with troubleshooting |
| [BACKEND_API.md](BACKEND_API.md) | Complete API endpoint documentation |
| [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | Implementation summary and what was built |
| [IMPLEMENTATION_CHECKLIST.md](IMPLEMENTATION_CHECKLIST.md) | Launch checklist and next steps |
| [QUICK_REFERENCE.md](QUICK_REFERENCE.md) | This file - quick navigation |

### Backend Code (`/backend/src/`)
| File | Purpose |
|------|---------|
| `index.ts` | Server setup, middleware, routes |
| `config/index.ts` | Configuration management |
| `config/database.ts` | MongoDB connection |
| `controllers/AuthController.ts` | Authentication endpoints |
| `controllers/SessionController.ts` | Session endpoints |
| `controllers/ReportController.ts` | Report endpoints |
| `services/AuthService.ts` | Authentication logic |
| `services/SessionService.ts` | Session management |
| `services/AnalysisService.ts` | AI detection logic |
| `models/User.ts` | User database schema |
| `models/Session.ts` | Session database schema |
| `models/Report.ts` | Report database schema |
| `middleware/auth.ts` | JWT auth & CORS |
| `routes/auth.ts` | Auth route handlers |
| `routes/session.ts` | Session route handlers |
| `routes/report.ts` | Report route handlers |
| `utils/analytics.ts` | Typing analysis functions |
| `utils/jwt.ts` | Token management |

### Frontend Code (`/frontend/src/`)
| File | Purpose |
|------|---------|
| `main.tsx` | React entry point |
| `App.tsx` | Routing & protected routes |
| `pages/LoginPage.tsx` | Google OAuth login |
| `pages/DashboardPage.tsx` | Session list & navigation |
| `pages/EditorPage.tsx` | Writing session editor |
| `pages/ReportPage.tsx` | Report display |
| `components/Editor.tsx` | Text input component |
| `components/TypingStatsPanel.tsx` | Real-time stats display |
| `components/ReportCard.tsx` | Report visualization |
| `components/SessionList.tsx` | Session history |
| `hooks/useAuth.tsx` | Authentication context |
| `hooks/useTracking.ts` | Keystroke tracking |
| `services/api.ts` | API communication |
| `types/app.ts` | TypeScript types |
| `styles/*.css` | All styling (11 files) |

### Shared Code (`/shared/`)
| File | Purpose |
|------|---------|
| `types/index.ts` | All TypeScript type definitions |

### Electron Code (`/electron/src/`)
| File | Purpose |
|------|---------|
| `main/index.ts` | Electron main process |
| `preload/index.ts` | IPC preload script |

---

## 🚀 Quick Start (5 minutes)

```bash
# 1. Backend Setup
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run dev
# Runs on http://localhost:5000

# 2. Frontend Setup (new terminal)
cd frontend
npm install
npm run dev
# Opens http://localhost:3000 automatically

# 3. Open browser & login with Google account
# Done! 🎉
```

---

## 📡 API Endpoints Cheat Sheet

### POST /api/auth/google
Login with Google OAuth
```json
{ "idToken": "token", "role": "student" }
```

### GET /api/auth/user
Get current user (requires token)

### POST /api/session/start
Create new session (requires token)

### POST /api/session/keystroke
Submit keystroke batch (requires token)
```json
{
  "sessionId": "id",
  "keystrokes": [...],
  "currentContent": "text"
}
```

### POST /api/session/end
Finish session & analyze (requires token)
```json
{ "sessionId": "id", "finalContent": "text" }
```

### GET /api/reports
Get all user reports (requires token)

### GET /api/reports/:sessionId
Get specific report (requires token)

---

## 🎯 Core Algorithms

### Authenticity Score Calculation
```
Base Score: 100

Deduct:
- 25 pts if typing variance < 50ms (too consistent = AI)
- 10 pts if typing variance < 100ms (somewhat consistent)
- 20 pts if avg pause < 100ms (no thinking = AI)
- 15 pts if edits < 1% (too perfect = AI)
- 20 pts if multiple pastes (copy-pasted = AI)

Score Range:
80-100: Likely Human
60-80:  Probably Human
40-60:  Mixed
20-40:  Likely AI
0-20:   Very Likely AI
```

### Keystroke Analysis
```typescript
// Available metrics:
- totalKeystrokes: Number of keys pressed
- averageTypingSpeed: Words per minute
- stdDeviation: Consistency of typing speed
- backspaceCount: Self-corrections
- deleteCount: Additional self-corrections
- pasteCount: Copy-pasted content
- averagePauseDuration: Think time
- averageKeyInterval: Time between keys
```

---

## 🔑 Environment Variables

### Backend .env
```
MONGODB_URI=mongodb://...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
JWT_SECRET=any-random-string
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

---

## 📊 Database Schema Quick Ref

### Users Collection
```json
{
  "_id": ObjectId,
  "name": "string",
  "email": "string",
  "googleId": "string",
  "role": "student | teacher",
  "profileImage": "string?",
  "createdAt": Date,
  "updatedAt": Date
}
```

### Sessions Collection
```json
{
  "_id": ObjectId,
  "userId": ObjectId,
  "content": "string",
  "keystrokes": [...],
  "typingStats": {...},
  "authenticityScore": number,
  "startTime": Date,
  "endTime": Date,
  "flags": [string],
  "createdAt": Date
}
```

### Reports Collection
```json
{
  "_id": ObjectId,
  "userId": ObjectId,
  "sessionId": ObjectId,
  "analysisResult": {...},
  "createdAt": Date
}
```

---

## 🔐 Authentication Flow

```
1. User clicks "Sign in with Google"
   ↓
2. Google OAuth popup
   ↓
3. User selects role (Student/Teacher)
   ↓
4. Backend verifies token via Google
   ↓
5. Backend creates/updates user in DB
   ↓
6. Backend generates JWT token
   ↓
7. Frontend stores token in localStorage
   ↓
8. Redirect to Dashboard
   ↓
9. All future API calls include JWT token
```

---

## 💾 Data Flow: Creating a Session

```
Frontend                          Backend
   ↓                              ↓
1. User clicks "New Session"
   ├──POST /session/start────→ Create session in DB
   ←──returns sessionId────────
   
2. User types
   ├─keystroke captured
   ├─accumulate 20 keystrokes
   
3. Batch ready
   ├──POST /session/keystroke→ Store keystrokes
   ├──                        ├─ Calculate stats
   ├──                        └─ Return updated stats
   ←──updated stats─────────
   
4. User clicks Finish
   ├──POST /session/end────→ Finalize session
   ├──                       ├─ Run AI detection
   ├──                       ├─ Generate report
   ├──                       └─ Calculate score
   ←──report with score────
   
5. Display report
```

---

## 🧪 Testing Quick Commands

```bash
# Backend health check
curl http://localhost:5000/health

# Frontend running?
# Check http://localhost:3000

# Database connection?
# Check MongoDB Atlas dashboard or local mongo shell
```

---

## 📈 Performance Tips

### Backend
- ✓ Database indices on userId, createdAt
- ✓ Batch keystroke processing (20 at a time)
- ✓ Async/await for non-blocking operations
- ✓ JWT token caching

### Frontend
- ✓ React Context for auth state
- ✓ Custom hooks for tracking
- ✓ CSS optimized with media queries
- ✓ Keyboard event debouncing

### Database
- ✓ Compound index on (userId, createdAt)
- ✓ Single index on sessionId
- ✓ Query optimization with projections

---

## 🐛 Debugging Tips

### Backend Debugging
```bash
# Enable debug logs
export DEBUG=vi-notes:*
npm run dev

# Test API endpoint
curl -H "Authorization: Bearer <token>" http://localhost:5000/api/auth/user

# Check MongoDB
mongo
> use vi-notes
> db.sessions.find().pretty()
```

### Frontend Debugging
```bash
# Open DevTools: F12
# Network tab: See API calls
# Console tab: Check for errors
# React DevTools: Inspect components
```

### Common Error Messages
| Error | Solution |
|-------|----------|
| "Cannot find module" | Run `npm install` |
| "ECONNREFUSED" | MongoDB not running |
| "Invalid token" | Token expired, login again |
| "CORS error" | Backend/frontend URL mismatch |

---

## 📚 Learning Path

1. **Start Here**: Read [README.md](README.md)
2. **Setup**: Follow [SETUP_GUIDE.md](SETUP_GUIDE.md)
3. **API**: Review [BACKEND_API.md](BACKEND_API.md)
4. **Code**: Explore `/backend/src/` structure
5. **Frontend**: Check `/frontend/src/` components
6. **Types**: Review `/shared/types/index.ts`
7. **Enhance**: Add features using checklist

---

## 🚀 Deploy Commands

### Build Backend
```bash
cd backend
npm run build
# Output in /dist folder
```

### Build Frontend
```bash
cd frontend
npm run build
# Output in /dist folder
```

### Deploy Backend (Heroku)
```bash
heroku login
heroku create app-name
git push heroku main
```

### Deploy Frontend (Vercel)
```bash
vercel
# Follow prompts
```

---

## 📞 Key Contacts & References

- **Google OAuth**: https://developers.google.com/identity
- **MongoDB Docs**: https://docs.mongodb.com/
- **Express Guide**: https://expressjs.com/
- **React Docs**: https://react.dev/
- **TypeScript Handbook**: https://www.typescriptlang.org/

---

## ✅ Validation Checklist

### Before Deploying
- [ ] All environment variables set
- [ ] Database backups configured
- [ ] HTTPS enabled
- [ ] Error tracking configured
- [ ] Performance tested
- [ ] Security reviewed
- [ ] Database indices created
- [ ] OAuth credentials valid

---

## 🎉 You're All Set!

### Next Steps:
1. Follow SETUP_GUIDE.md (5 minutes)
2. Create your first session
3. Review analysis report
4. Explore the code
5. Deploy to production (optional)

### Need Help?
- Check SETUP_GUIDE troubleshooting
- Review BACKEND_API documentation
- Read code comments
- Check browser console

---

**Happy analyzing! 🚀**

For detailed information, see the specific documentation files listed at the top of this guide.
