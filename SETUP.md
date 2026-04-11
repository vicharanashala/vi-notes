# Setup Guide - Vi-Notes Development

## Prerequisites

- Node.js v18+
- npm or yarn
- MongoDB v7.0+ (or Docker)
- Git

## Quick Start

### 1. MongoDB Setup (Choose One)

#### Option A: Using Docker (Recommended)

```bash
# From project root
docker-compose up -d

# Verify it's running
docker ps | grep vi-notes-mongodb
```

#### Option B: Local MongoDB

Install MongoDB v7.0+ and start the service:
```bash
# macOS (Homebrew)
brew install mongodb-community
brew services start mongodb-community

# Windows
# Download from https://www.mongodb.com/try/download/community

# Linux (Ubuntu)
sudo apt-get install -y mongodb
sudo systemctl start mongod
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file (already provided as .env.example)
# Update values if needed
cat .env

# Start backend (development mode with auto-reload)
npm run dev

# Backend should be running on http://localhost:5000
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start frontend (development server)
npm run dev

# Frontend should be running on http://localhost:3000
```

## API Endpoints

### Authentication

```bash
# Register
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

# Response
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "email": "user@example.com"
  }
}
```

```bash
# Login
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Sessions

All session endpoints require Bearer token in Authorization header:
```
Authorization: Bearer <your_token_here>
```

```bash
# Create session
POST http://localhost:5000/api/sessions
{ "content": "" }

# Get all sessions
GET http://localhost:5000/api/sessions

# Get specific session
GET http://localhost:5000/api/sessions/:sessionId

# Update session content
PUT http://localhost:5000/api/sessions/:sessionId
{ "content": "Updated content..." }

# Delete session
DELETE http://localhost:5000/api/sessions/:sessionId
```

### Paste Events

```bash
# Record paste event
POST http://localhost:5000/api/sessions/:sessionId/paste-events
{
  "timestamp": 1234567890000,
  "characterCount": 150,
  "position": 25
}

# Response
{
  "message": "Paste event recorded",
  "eventId": "...",
  "event": {
    "timestamp": "2024-12-20T10:30:00.000Z",
    "characterCount": 150,
    "position": 25
  }
}
```

## Development Workflow

### Backend Development

```bash
cd backend

# Start in watch mode
npm run dev

# Server will auto-reload on file changes
# Check logs for any errors
```

### Frontend Development

```bash
cd frontend

# Start Vite dev server
npm run dev

# Frontend reloads automatically on file changes
```

### Testing with Postman

1. Import endpoints listed above
2. Test registration → get token
3. Use token in subsequent requests (paste in Authorization: Bearer {token})

## Troubleshooting

### Cannot connect to MongoDB

```bash
# Check if MongoDB is running
mongo --eval "db.adminCommand('ping')" --quiet

# If using Docker
docker logs vi-notes-mongodb

# Restart Docker container
docker-compose down
docker-compose up -d
```

### Port already in use

```bash
# Change PORT in backend/.env
# Change Vite port in frontend/vite.config.js

# Or kill process using the port
# Linux/macOS: sudo lsof -ti:5000 | xargs kill -9
# Windows: netstat -ano | findstr :5000
```

### Token expiration

Tokens last 7 days. Re-login for new token:
```bash
POST http://localhost:5000/api/auth/login
```

## Next Steps

1. Test the full flow: Register → Create session → Type text → Test paste detection
2. Monitor browser console and backend logs for errors
3. Verify paste events are stored (without actual pasted text) in MongoDB
