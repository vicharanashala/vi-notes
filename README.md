# Vi-Notes

Vi-Notes is an authenticity verification platform for distinguishing likely human-authored writing from likely AI-assisted or AI-generated writing.

The project combines:
- Writing-behavior telemetry from active drafting sessions
- Statistical and linguistic analysis of final text
- Cross-verification between behavior and content

This repository now contains a complete runnable MVP implementation using a MERN-aligned architecture with Electron + React frontend and a Node/Express + MongoDB backend.

## What Is Implemented

### Desktop Writer + Monitor
- Electron desktop shell with React + TypeScript renderer
- Session controls: start monitoring, write, finalize, analyze
- Metadata-only event capture during active writing sessions
- No raw keystroke value storage in telemetry

### Writing Session Monitoring
- Key timing metadata events
- Deletion and revision metadata
- Paste event and pasted character count
- Focus and editing-flow metadata

### Backend APIs
- Create session
- Append session events
- Finalize session with text
- Generate and fetch authenticity reports

### Analysis Engine
- Behavioral scoring from timing variance, pause patterns, revisions, and paste behavior
- Textual scoring from sentence-length variability and lexical diversity
- Cross-verification scoring from behavior-content consistency checks
- Combined confidence score and classification

### Reporting
- Human-authorship confidence score
- Classification:
	- likely-human
	- mixed-or-assisted
	- likely-ai-generated
- Indicators explaining why score moved up or down
- Suspicious segments with confidence impact

## Monorepo Structure

```text
.
├── apps
│   ├── desktop   # Electron + React client
│   └── server    # Express + MongoDB API and analysis engine
├── packages
│   └── shared    # Shared TypeScript domain types
└── README.md
```

## Tech Stack

- Frontend: React, TypeScript, Electron, Vite
- Backend: Node.js, Express.js, TypeScript
- Database: MongoDB with Mongoose
- Validation: Zod
- Shared contracts: workspace package

## API Endpoints

### Health
- `GET /health`

### Sessions
- `POST /api/sessions`
	- Body: `{ "userId"?: string, "title"?: string }`
	- Returns: `{ "sessionId": string, "createdAt": string }`

- `POST /api/sessions/:sessionId/events`
	- Body: `{ "events": WritingEvent[] }`
	- Returns: accepted event counts

- `POST /api/sessions/:sessionId/finalize`
	- Body: `{ "text": string }`
	- Returns: `{ "reportId": string, "confidenceScore": number, "classification": string }`

### Reports
- `GET /api/reports/:reportId`
	- Returns full authenticity report payload

## Privacy Principles in This MVP

- Keyboard telemetry stores event metadata only
- No raw key content persisted from key events
- Session capture occurs only during explicitly started sessions
- Analysis is transparent through indicators and report breakdown

## Local Setup

### Prerequisites
- Node.js 20+
- npm 10+
- A reachable MongoDB instance (local or Atlas)

### Install

```bash
npm install
cp .env.example .env
```

Then edit `.env` and set your real `MONGODB_URI` before running any dev command.

### Environment

Use `.env` values:

```env
MONGODB_URI=mongodb://localhost:27017/vi-notes
PORT=4000
PORT_FALLBACK_ATTEMPTS=10
CLIENT_ORIGIN=http://localhost:5173,http://localhost:5174
VITE_API_BASE_URL=http://localhost:4000
```

`MONGODB_URI` is required. If this URI is missing, invalid, or unreachable, startup fails.
If `PORT` is already occupied, the server automatically retries on the next port up to `PORT_FALLBACK_ATTEMPTS` times.
If Vite changes frontend dev ports (for example from `5173` to `5174`), include all expected origins in `CLIENT_ORIGIN`.

### Run Backend

```bash
npm run dev:server
```

### Run Full Stack (Recommended)

```bash
npm run dev
```

This starts:
- API server (default `http://localhost:4000`, auto-fallback to next ports if occupied)
- Desktop renderer in browser mode at `http://localhost:5173`

### Run Electron Desktop App

```bash
npm run dev:desktop
```

API root (`/`) returns service metadata and endpoint docs. Use the desktop UI for end-user workflow.

### Build

```bash
npm run build
```

## Future ML Integration Points

The current scoring engine is deterministic and interpretable. Advanced ML integration can be added behind the analysis service by:
- Replacing/augmenting score components with supervised classification
- Adding anomaly detection over event streams
- Introducing model-versioned report metadata

## Contributing

Contributions are welcome for:
- Improved telemetry features
- Better report explainability
- Stronger statistical/ML analysis modules
- Test coverage and benchmark datasets

Open an issue before larger feature work so implementation scope can be aligned.

## License

This project is licensed under the MIT License.
