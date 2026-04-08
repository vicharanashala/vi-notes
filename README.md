# Vi-Notes (MVP)

Vi-Notes is an authenticity verification platform for written content. This desktop MVP combines:

- A distraction-free writing interface
- Real-time keyboard behavior capture (typing, deletion, paste events)
- Statistical text signature analysis
- Session authenticity reports with confidence score and suspicious pattern evidence

## Tech Stack

- Frontend: React + TypeScript + Vite
- Desktop Shell: Electron
- Backend: Node.js + Express

## Features

- Email/password registration and login
- JWT-based authenticated sessions
- MongoDB-backed writing-session storage
- Saved report history per user
- Real-time typing-behavior capture and authenticity analysis

## Environment Setup

Create a `.env` file from `.env.example`:

```bash
cp .env.example .env
```

Then set:

- `MONGODB_URI`: your MongoDB connection string
- `JWT_SECRET`: any long random string used to sign login tokens
- `VI_NOTES_PORT`: optional, defaults to `4173`

## Run Locally

```bash
npm install
npm run dev
```

This starts:

- React app on `http://localhost:5173`
- Analysis API on `http://localhost:4173`
- Electron desktop window loading the React app

## MongoDB Setup

### Local MongoDB Community Server

1. Install MongoDB Community Edition for macOS.
2. Start MongoDB locally.

If you installed with Homebrew, the common commands are:

```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

Use this in `.env`:

```bash
MONGODB_URI=mongodb://127.0.0.1:27017/vi-notes
```

### MongoDB Atlas

1. Create a free cluster in MongoDB Atlas.
2. Create a database user and allow your IP address.
3. Copy the connection string into `.env`.

Example:

```bash
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/vi-notes?retryWrites=true&w=majority
```

## JWT Setup

JWT is used here for login authentication after a user signs in.

1. Generate a long random secret.
2. Put it in `.env` as `JWT_SECRET`.

Example:

```bash
JWT_SECRET=9e4f22f70f4f0b3d4d1d6f889d0f1f8d8a1d4cdd3e785d1a
```

You do not need a separate JWT service. The Express server signs and verifies tokens itself using this secret.

## Auth And Session Flow

- Users register with email and password.
- Passwords are hashed before storing in MongoDB.
- Login returns a JWT token.
- The frontend stores that token and sends it with authenticated requests.
- Saved writing sessions are stored with:
  - the user id
  - the written text
  - the captured typing events
  - session timing
  - the generated authenticity report

## Saved Data Shape

Each writing session stores:

- `userId`
- `text`
- `events`
- `startedAt`
- `endedAt`
- `report`
- `createdAt`

## Current Detection Signals

- Typing rhythm variability
- Pause distribution
- Deletion/correction frequency
- Paste event tracking
- Lexical diversity and sentence length variance
- Keyboard activity volume vs text length correlation

## Important Note

This is an MVP scoring engine intended for iterative improvement. For production use, add:

- Secure keystroke storage and encryption at rest
- Per-user baseline modeling
- Supervised human/AI classifiers (TensorFlow/PyTorch)
- Anomaly detection and adversarial robustness testing
- Formal calibration and false-positive evaluation
