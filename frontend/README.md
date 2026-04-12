# Vi-Notes Frontend

React + TypeScript + Vite. Obsidian dark UI with amber accents.

## Setup

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

The Vite dev server proxies `/api/*` → `http://localhost:5000` automatically.

## Key Pages

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | Landing | Hero + feature overview |
| `/register` | Register | Account creation |
| `/login` | Login | Authentication |
| `/dashboard` | Dashboard | Session list + stats |
| `/editor` | Editor | Writing interface with live capture |
| `/report/:id` | Report | Analysis results + visualisations |
| `/analytics` | Analytics | Score trends + charts |

## Feature Hooks

| Hook | File | Purpose |
|------|------|---------|
| `useKeystrokeCapture` | hooks/useKeystrokeCapture.ts | Records keydown/keyup with dwell + flight times |
| `usePasteDetection` | hooks/usePasteDetection.ts | Captures paste events with char/word counts |
| `useSessionTimer` | hooks/useSessionTimer.ts | Elapsed time display |
