# Vi-Notes — Behavioral Authorship Verification

> *Prove you wrote it. The way you typed never lies.*

Vi-Notes monitors writing in real-time, capturing keystroke rhythms, pause patterns, correction behaviors, and paste events — then runs an ML pipeline to generate an authenticity report distinguishing human from AI-generated text.

---

## Architecture

```
vi-notes/
├── backend/     Express + TypeScript + MongoDB Atlas  (port 5000)
├── frontend/    React + TypeScript + Vite             (port 5173)
└── ml-service/  FastAPI + Python                      (port 8000)
```

### Request flow
```
Browser → React (5173)
  ↓ /api/* proxy
Express Backend (5000)
  ↓ POST /analyse
FastAPI ML Service (8000)
  ↓ returns AnalysisResult
Backend saves to MongoDB Atlas
  ↓
React displays Report
```

---

## Quick Start

### 1 — Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in MONGODB_URI and JWT_SECRET
npm run dev            # http://localhost:5000
```

### 2 — ML Service

```bash
cd ml-service
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 3 — Frontend

```bash
cd frontend
npm install
npm run dev   # http://localhost:5173
```

---

## ML Pipeline (v2 — Fixed)

```
POST /analyse
│
├── feature_engineering.py     20+ behavioral features
├── text_analysis.py           Linguistic NLP features (fixed transition detection)
├── anomaly_detection.py       8 rule-based detectors (recalibrated thresholds)
└── fusion_engine.py           Confidence-aware weighted ensemble
    ├── behavioral_score × 0.45–0.65 (data-volume adaptive)
    ├── textual_score    × 0.35–0.55
    └── flag_penalty     × confidence_factor (no more over-penalization)
```

### Key fixes in v2

| Component | Fix |
|-----------|-----|
| `fusion_engine.py` | Non-linear confidence, confidence-scaled penalties, adaptive weights |
| `anomaly_detection.py` | Recalibrated thresholds (CV < 0.08 not 0.1), longer session requirements |
| `text_analysis.py` | Word-boundary transition detection, improved filler word counting |
| `mlClientService.ts` | Explicit payload mapping, extended timeout, better error messages |
| `analysisController.ts` | Auto-computes metadata if missing, word-count validation |

### Verdicts

| Score | Verdict |
|-------|---------|
| ≥ 72 (high confidence) | `HUMAN` |
| 42–72 | `MIXED` |
| < 42 | `AI_SUSPECTED` |
| < 30 words | `INSUFFICIENT_DATA` |

Thresholds widen at lower confidence to avoid false positives on short sessions.

---

## Design System (v2)

- **Palette**: Deep navy (`#050810`) + electric teal (`#00e5c3`) + violet (`#8b5cf6`)
- **Typography**: Space Grotesk (UI) + JetBrains Mono (data) + Playfair Display (serif accents)
- **Components**: Glassmorphism navbar, animated score rings, confidence-aware verdict banners

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 18, TypeScript, Vite, React Router |
| Backend | Node.js, Express, TypeScript, Mongoose, JWT, Zod, bcryptjs |
| ML | FastAPI, Pydantic v2, NumPy, SciPy, textstat |
| Database | MongoDB Atlas |

---

## License

MIT
