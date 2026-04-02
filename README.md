# Vi-Notes

Vi-Notes is a prototype authenticity verification platform focused on capturing
writing session content plus typing metadata. This repository currently ships a
minimal TypeScript/Express API that stores sessions in MongoDB.

---

## What This Prototype Does

- Accepts writing sessions with `content` and `typingMetadata`.
- Associates each session with a `userId`.
- Persists sessions in MongoDB for later retrieval.
- Exposes simple REST endpoints for create/list/fetch.

This version intentionally skips advanced analysis so it can be integrated into
a larger app without conflicting design choices.

---

## How It Works

### Request Flow

1. `src/index.ts` boots the Express app and mounts the routes.
2. `src/routes/sessions.ts` wires REST endpoints to controllers.
3. `src/controllers/sessionsController.ts` validates inputs and shapes responses.
4. `src/services/sessionService.ts` builds the session record and delegates to
   storage.
5. `src/services/storage.ts` connects to MongoDB and performs CRUD operations.

### Storage Model

Sessions are stored in MongoDB documents with this shape:

```json
{
    "id": "uuid",
    "userId": "user-123",
    "content": "Text written in the session",
    "typingMetadata": {
        "pauseCount": 12,
        "deletions": 4
    },
    "createdAt": "2026-04-02T12:34:56.000Z",
    "updatedAt": "2026-04-02T12:34:56.000Z"
}
```

No raw keystroke content is stored. Only metadata supplied by the client is
persisted.

---

## API Reference

### Health Check

- `GET /health`
- Response: `{ "ok": true }`

### Create Session

- `POST /sessions`
- Body:

```json
{
    "userId": "user-123",
    "content": "Draft text...",
    "typingMetadata": {
        "pauseCount": 10,
        "avgSpeed": 3.4
    }
}
```

Example request:

```bash
curl -X POST http://localhost:3000/sessions \
    -H "Content-Type: application/json" \
    -d "{\"userId\":\"user-123\",\"content\":\"Draft text...\",\"typingMetadata\":{\"pauseCount\":10,\"avgSpeed\":3.4}}"
```

Example response:

```json
{
    "id": "1b4b1f9a-9e4f-4f6e-8e9b-0a0f7c2b3e21",
    "userId": "user-123",
    "content": "Draft text...",
    "typingMetadata": {
        "pauseCount": 10,
        "avgSpeed": 3.4
    },
    "createdAt": "2026-04-02T12:34:56.000Z",
    "updatedAt": "2026-04-02T12:34:56.000Z"
}
```

- Response: `201` and the stored session record.
- Validation rules:
    - `userId` must be a non-empty string.
    - `content` must be a string.
    - `typingMetadata` (if provided) must be an object.

### List Sessions By User

- `GET /sessions?userId=user-123`
- Response:

```json
{
    "sessions": [
        {
            "id": "...",
            "userId": "...",
            "content": "...",
            "typingMetadata": {},
            "createdAt": "...",
            "updatedAt": "..."
        }
    ]
}
```

Example request:

```bash
curl "http://localhost:3000/sessions?userId=user-123"
```

### Get Session By Id

- `GET /sessions/:id`
- Response: session record or `404` if not found.

Example request:

```bash
curl http://localhost:3000/sessions/1b4b1f9a-9e4f-4f6e-8e9b-0a0f7c2b3e21
```

---

## Project Structure

```
src/
    index.ts
    routes/
        sessions.ts
    controllers/
        sessionsController.ts
    services/
        sessionService.ts
        storage.ts
```

---

## Running The Server

1. Install dependencies: `npm install`
2. Start the server: `npm start`

The server listens on `PORT` (default `3000`).

### Environment Variables

Create a `.env` file based on `.env.example`:

- `MONGODB_URI` required connection string
- `MONGODB_DB` optional database name (default `vi_notes`)
- `MONGODB_COLLECTION` optional collection name (default `sessions`)
- `PORT` optional server port (default `3000`)

### Important Note About TypeScript Runtime

The current start script runs `node src/index.ts`. Running TypeScript directly
requires a TypeScript runtime such as `tsx` or `ts-node`, or a build step using
`tsc` to compile to JavaScript. If you plan to run this as-is, add a TS runtime
or convert the script to point at compiled output.

---

## Extensibility Notes

- Add authentication middleware to secure session endpoints.
- Expand `typingMetadata` to match your keystroke capture schema.
- Introduce analysis pipelines without changing the API contract.

---

## Contributing

Contributions are welcome. If you want to add new features or change the
behavior, open an issue or pull request with a brief description and rationale.

---

## License

This project is licensed under the MIT License.
