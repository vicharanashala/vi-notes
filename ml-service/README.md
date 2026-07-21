# Vi-Notes ML Inference Service

Standalone inference scaffold for Vi-Notes.

## What it provides

- `GET /health` for service health checks
- `GET /version` for model/service metadata
- `POST /predict` for deterministic inference output
- Optional model artifact loading via `MODEL_ARTIFACT_PATH`

## Run locally

```powershell
cd D:\VI-Notes\ml-service
& 'C:\Users\User\AppData\Local\Python\pythoncore-3.14-64\python.exe' -m app.main
```

Then open:

- `http://localhost:8001/health`
- `http://localhost:8001/version`

## Example request

```powershell
$body = @{
  sessionId = "demo-session"
  content = "This is a sample writing session."
  wordCount = 6
  timingSummary = @{ totalKeystrokes = 20; avgHoldMs = 95; avgGapMs = 140 }
  pasteSummary = @{ totalEvents = 1; totalChars = 5 }
} | ConvertTo-Json -Depth 5

Invoke-RestMethod `
  -Method Post `
  -Uri http://localhost:8001/predict `
  -ContentType "application/json" `
  -Body $body
```

Or run the demo scorer directly:

```powershell
cd D:\VI-Notes\ml-service
& 'C:\Users\User\AppData\Local\Python\pythoncore-3.14-64\python.exe' -m scripts.demo_predict
```

## Notes

This service is intentionally deterministic right now so the backend can consume it immediately.
Replace the scoring engine in `app/scoring.py` with a trained model later.
