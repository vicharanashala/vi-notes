# Vi-Notes ML Service

FastAPI-based analysis engine that powers Vi-Notes authenticity scoring.

## Pipeline

```
POST /analyse
  │
  ├─ feature_engineering.py   → 20+ behavioral features from keystroke timing
  ├─ text_analysis.py         → NLP linguistic features (sentence CV, hapax, transitions)
  ├─ anomaly_detection.py     → 8 rule-based detectors → SuspicionFlags
  └─ fusion_engine.py         → Weighted ensemble → final score + verdict
```

## Setup

```bash
cd ml-service
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /health | Health check |
| POST | /analyse | Full session analysis |

## Scoring

- **Behavioral score** (60% weight): keystroke rhythm, pause patterns, error rate, paste ratio
- **Textual score** (40% weight): sentence length variation, vocabulary idiosyncrasy, transition word density

### Verdicts
| Score | Verdict |
|-------|---------|
| 75–100 | HUMAN |
| 45–74 | MIXED |
| 0–44 | AI_SUSPECTED |
| < 30 words | INSUFFICIENT_DATA |
