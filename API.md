# API Documentation - Vi-Notes

## Base URL

```
http://localhost:5000/api
```

## Authentication

All protected endpoints require a Bearer token in the `Authorization` header:

```
Authorization: Bearer <jwt_token>
```

Tokens are obtained from `/auth/register` or `/auth/login` and expire after 7 days.

---

## Endpoints

### Authentication Routes

#### Register User

**Endpoint:** `POST /auth/register`  
**Authentication:** None (Public)

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "secure_password"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "63abc123def456ghi789",
    "email": "user@example.com"
  }
}
```

**Errors:**
- `400`: Email already exists or invalid input
- `500`: Server error

---

#### Login User

**Endpoint:** `POST /auth/login`  
**Authentication:** None (Public)

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "secure_password"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "63abc123def456ghi789",
    "email": "user@example.com"
  }
}
```

**Errors:**
- `401`: Invalid credentials
- `400`: Missing email or password

---

### Session Routes

#### Create Session

**Endpoint:** `POST /sessions`  
**Authentication:** Required

**Request Body:**
```json
{
  "content": ""
}
```

**Response (201 Created):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "userId": "507f1f77bcf86cd799439010",
  "content": "",
  "pasteEvents": [],
  "createdAt": "2024-12-20T10:30:00.000Z",
  "updatedAt": "2024-12-20T10:30:00.000Z"
}
```

---

#### Get All Sessions

**Endpoint:** `GET /sessions`  
**Authentication:** Required

**Response (200 OK):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439010",
    "content": "This is my first note...",
    "createdAt": "2024-12-20T10:30:00.000Z",
    "updatedAt": "2024-12-20T10:30:00.000Z"
  },
  {
    "_id": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439010",
    "content": "Another session...",
    "createdAt": "2024-12-20T11:00:00.000Z",
    "updatedAt": "2024-12-20T11:00:00.000Z"
  }
]
```

**Note:** Paste events are excluded from this list view for performance.

---

#### Get Specific Session

**Endpoint:** `GET /sessions/:sessionId`  
**Authentication:** Required

**Response (200 OK):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "userId": "507f1f77bcf86cd799439010",
  "content": "This is my first note...",
  "pasteEvents": [
    {
      "_id": "607f1f77bcf86cd799439011",
      "timestamp": "2024-12-20T10:35:00.000Z",
      "characterCount": 150,
      "position": 25
    },
    {
      "_id": "607f1f77bcf86cd799439012",
      "timestamp": "2024-12-20T10:40:00.000Z",
      "characterCount": 87,
      "position": 200
    }
  ],
  "createdAt": "2024-12-20T10:30:00.000Z",
  "updatedAt": "2024-12-20T10:40:00.000Z"
}
```

**Errors:**
- `404`: Session not found
- `403`: Not authorized to access this session

---

#### Update Session Content

**Endpoint:** `PUT /sessions/:sessionId`  
**Authentication:** Required

**Request Body:**
```json
{
  "content": "Updated content of the writing session..."
}
```

**Response (200 OK):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "userId": "507f1f77bcf86cd799439010",
  "content": "Updated content of the writing session...",
  "pasteEvents": [],
  "createdAt": "2024-12-20T10:30:00.000Z",
  "updatedAt": "2024-12-20T10:50:00.000Z"
}
```

**Errors:**
- `404`: Session not found
- `403`: Not authorized to update this session

---

#### Delete Session

**Endpoint:** `DELETE /sessions/:sessionId`  
**Authentication:** Required

**Response (200 OK):**
```json
{
  "message": "Session deleted successfully"
}
```

**Errors:**
- `404`: Session not found
- `403`: Not authorized to delete this session

---

### Paste Events

#### Record Paste Event

**Endpoint:** `POST /sessions/:sessionId/paste-events`  
**Authentication:** Required

**Important:** This endpoint records **ONLY metadata** — never the actual pasted text. Character count and timing signals are captured for analysis.

**Request Body:**
```json
{
  "timestamp": 1734096600000,
  "characterCount": 150,
  "position": 25
}
```

**Parameters:**
- `timestamp` (optional): Epoch timestamp of the paste. Defaults to current time.
- `characterCount` (required): Number of characters pasted (Integer, >= 0)
- `position` (optional): Position in the text where paste occurred (Integer, defaults to 0)

**Response (201 Created):**
```json
{
  "message": "Paste event recorded",
  "eventId": "607f1f77bcf86cd799439011",
  "event": {
    "timestamp": "2024-12-20T10:30:00.000Z",
    "characterCount": 150,
    "position": 25
  }
}
```

**Privacy Guarantee:**
- The actual pasted text is **NEVER stored** in the database or logs
- Only the event metadata (timing, count, position) is retained
- Character count allows authenticity analysis without exposing content

**Errors:**
- `400`: Character count not provided
- `404`: Session not found
- `403`: Not authorized to update this session

---

## Error Handling

All endpoints may return:

```json
{
  "message": "Error description"
}
```

**Common HTTP Status Codes:**
- `201`: Created (successful POST)
- `200`: OK (successful GET/PUT)
- `400`: Bad Request (invalid input)
- `401`: Unauthorized (missing/invalid token)
- `403`: Forbidden (not authorized for resource)
- `404`: Not Found (resource doesn't exist)
- `500`: Server Error

---

## Rate Limiting

No rate limiting currently implemented. Recommended for production:
- Auth endpoints: 10 requests per minute per IP
- Session endpoints: 100 requests per minute per user

---

## Testing with cURL

### Register

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Login & Extract Token

```bash
TOKEN=$(curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }' | jq -r '.token')

echo $TOKEN
```

### Create Session

```bash
curl -X POST http://localhost:5000/api/sessions \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "content": ""
  }'
```

### Record Paste Event

```bash
curl -X POST http://localhost:5000/api/sessions/507f1f77bcf86cd799439011/paste-events \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "characterCount": 150,
    "position": 25
  }'
```
