# Vi-Notes Backend API Documentation

## Overview

The Vi-Notes backend is a Node.js + Express server that handles:
- User authentication via Google OAuth
- Keystroke data storage
- Session management
- AI detection analysis
- Report generation

## Getting Started

### Installation

```bash
npm install
```

### Configuration

Create a `.env` file:

```env
MONGODB_URI=mongodb://localhost:27017/vi-notes
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
JWT_SECRET=your_secret_key
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Running

```bash
npm run dev      # Development mode with ts-node
npm run build    # Build TypeScript
npm start        # Run compiled JavaScript
npm run test     # Run tests
```

## API Routes

### Authentication Routes (`/api/auth`)

#### POST `/api/auth/google`
Google OAuth authentication endpoint.

**Request:**
```json
{
  "idToken": "google_id_token_string",
  "role": "student" | "teacher"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "_id": "user_id",
    "name": "User Name",
    "email": "user@example.com",
    "role": "student"
  },
  "token": "jwt_token"
}
```

#### GET `/api/auth/user` (Protected)
Get current authenticated user information.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "_id": "user_id",
  "name": "User Name",
  "email": "user@example.com",
  "role": "student",
  "profileImage": "image_url"
}
```

#### PUT `/api/auth/role` (Protected)
Update user role.

**Request:**
```json
{
  "role": "teacher"
}
```

---

### Session Routes (`/api/session`)

#### POST `/api/session/start` (Protected)
Initialize a new typing session.

**Response:**
```json
{
  "userId": "user_id",
  "sessionId": "session_id",
  "content": "",
  "keystrokes": [],
  "textSnapshots": [],
  "pasteEvents": [],
  "startTime": "2024-01-01T10:00:00Z"
}
```

#### POST `/api/session/keystroke` (Protected)
Submit a batch of keystrokes.

**Request:**
```json
{
  "sessionId": "session_id",
  "keystrokes": [
    {
      "key": "a",
      "downTime": 1704110400000,
      "upTime": 1704110400050,
      "delay": 45
    }
  ],
  "currentContent": "Full text so far",
  "pasteEvent": {
    "textLength": 10,
    "position": 50
  }
}
```

**Response:**
Returns updated SessionData with recalculated statistics.

#### POST `/api/session/end` (Protected)
Finish a session and trigger analysis.

**Request:**
```json
{
  "sessionId": "session_id",
  "finalContent": "Complete text content"
}
```

**Response:**
```json
{
  "userId": "user_id",
  "sessionId": "session_id",
  "content": "Complete text content",
  "endTime": "2024-01-01T10:30:00Z",
  "typingStats": { ... },
  "analysisResult": {
    "authenticityScore": 75,
    "flags": [ ... ],
    "summary": "...",
    "metrics": { ... }
  }
}
```

#### GET `/api/session` (Protected)
Get all sessions for the authenticated user.

**Response:**
```json
[
  {
    "userId": "user_id",
    "sessionId": "session_id",
    "content": "...",
    "startTime": "2024-01-01T10:00:00Z",
    "typingStats": { ... }
  }
]
```

#### GET `/api/session/:id` (Protected)
Get a specific session by ID.

**Response:**
SessionData object for the requested session.

---

### Report Routes (`/api/reports`)

#### GET `/api/reports` (Protected)
Get all reports for the authenticated user.

**Response:**
```json
[
  {
    "_id": "report_id",
    "userId": "user_id",
    "sessionId": "session_id",
    "analysisResult": { ... },
    "createdAt": "2024-01-01T10:30:00Z"
  }
]
```

#### GET `/api/reports/:sessionId` (Protected)
Get the report for a specific session.

**Response:**
```json
{
  "_id": "report_id",
  "userId": "user_id",
  "sessionId": "session_id",
  "analysisResult": {
    "authenticityScore": 75,
    "flags": [
      {
        "type": "MODERATE_TYPING_VARIANCE",
        "severity": "medium",
        "description": "Typing speed is relatively consistent."
      }
    ],
    "summary": "Moderate confidence this is human-written...",
    "metrics": {
      "typingConsistency": 68,
      "pausePatterns": 450,
      "editFrequency": 2.5,
      "pasteUsage": 0.1
    }
  },
  "createdAt": "2024-01-01T10:30:00Z"
}
```

---

## Data Types

### Keystroke
```typescript
{
  key: string;           // Character or key name
  downTime: number;      // Unix timestamp of key down
  upTime: number;        // Unix timestamp of key up
  delay: number;         // ms since previous keystroke
}
```

### TypingStats
```typescript
{
  totalKeystrokes: number;
  averageTypingSpeed: number;       // WPM
  stdDeviation: number;             // Standard deviation
  backspaceCount: number;
  deleteCount: number;
  pasteCount: number;
  totalPauseDuration: number;       // ms
  averagePauseDuration: number;     // ms
  averageKeyInterval: number;       // ms
}
```

### AnalysisResult
```typescript
{
  authenticityScore: number;        // 0-100
  flags: Array<{
    type: string;
    severity: "low" | "medium" | "high";
    description: string;
  }>;
  summary: string;
  metrics: {
    typingConsistency: number;
    pausePatterns: number;
    editFrequency: number;
    pasteUsage: number;
  };
}
```

---

## Error Handling

All errors return appropriate HTTP status codes with error messages:

```json
{
  "error": "Error message description"
}
```

### Common Status Codes
- **200**: Success
- **400**: Bad Request
- **401**: Unauthorized (missing/invalid token)
- **403**: Forbidden (insufficient permissions)
- **404**: Not Found
- **500**: Server Error

---

## Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

Tokens expire after 7 days by default (configurable via `JWT_EXPIRATION`).

---

## Database Models

### User Model
```typescript
{
  name: string;
  email: string;             // Unique
  googleId: string;          // Unique
  role: "student" | "teacher";
  profileImage?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### Session Model
```typescript
{
  userId: string;
  content: string;
  keystrokes: Keystroke[];
  textSnapshots: TextSnapshot[];
  pasteEvents: PasteEvent[];
  startTime: Date;
  endTime?: Date;
  typingStats?: TypingStats;
  authenticityScore?: number;
  flags?: string[];
  createdAt: Date;
  updatedAt: Date;
}
```

### Report Model
```typescript
{
  userId: string;
  sessionId: string;
  analysisResult: AnalysisResult;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## Service Layer

### AuthService
- `authenticateWithGoogle()` - Verify Google token and create/update user
- `getUserById()` - Retrieve user information
- `updateUserRole()` - Change user role

### SessionService
- `createSession()` - Initialize new session
- `addKeystrokes()` - Add keystroke batch to session
- `endSession()` - Finalize session and calculate stats
- `getSession()` - Retrieve specific session
- `getUserSessions()` - Get all sessions for user

### AnalysisService
- `analyzeSession()` - Perform AI detection analysis
- `getReport()` - Retrieve report for session
- `getUserReports()` - Get all reports for user

---

## Utility Functions

### Analytics Utilities
- `calculateTypingSpeed()` - Compute WPM
- `calculateStandardDeviation()` - Measure typing consistency
- `detectPauses()` - Find pause patterns
- `countEdits()` - Count backspace/delete events

### JWT Utilities
- `generateToken()` - Create JWT token
- `verifyToken()` - Validate JWT token
- `extractUserIdFromToken()` - Decode user ID

---

## Development

### Code Structure
- Clean separation of concerns (MVC pattern)
- TypeScript for type safety
- Async/await for asynchronous operations
- Comprehensive error handling

### Best Practices
- Input validation on all endpoints
- JWT token expiration management
- MongoDB indexing for performance
- CORS policy enforcement
