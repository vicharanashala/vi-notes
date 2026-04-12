# Vi-Notes Backend

Express + TypeScript + MongoDB Atlas REST API.

## Setup

```bash
cd backend
npm install
cp .env.example .env   # then fill in your values
npm run dev
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Random 48-char secret (see .env for generation command) |
| `ML_SERVICE_URL` | URL of the FastAPI ML service (default: http://localhost:8000) |

## API Routes

### Auth
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/register | ✗ | Register new user |
| POST | /api/auth/login | ✗ | Login |
| GET | /api/auth/me | ✓ | Get current user |

### Sessions
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/sessions | ✓ | Create session |
| GET | /api/sessions | ✓ | List sessions (paginated) |
| GET | /api/sessions/:id | ✓ | Get session |
| PUT | /api/sessions/:id | ✓ | Update (save content + keystrokes + pastes) |
| PATCH | /api/sessions/:id/complete | ✓ | Mark complete |
| DELETE | /api/sessions/:id | ✓ | Delete |

### Analysis
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/analysis/sessions/:id/analyse | ✓ | Trigger ML analysis |
| GET | /api/analysis/sessions/:id/report | ✓ | Get report |
| GET | /api/analysis/public/:token | ✗ | Public share link |
