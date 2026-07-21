# Vi-Notes Project Handoff Document

Vi-Notes is a human-writing authenticity verification platform that monitors real-time keystroke activity, timing dynamics, editing behaviors, and statistical signatures. It distinguishes genuine human composition from AI-generated or copy-pasted text using a combination of deterministic heuristics and a machine learning classification microservice.

---

## 📁 Project Directory Structure

```text
VI-Notes/
├── backend/                       # Node.js/Express Backend Server
│   ├── src/
│   │   ├── analysis/              # Heuristics & analyzer code
│   │   ├── controllers/           # Auth and Session logic (with title & delete support)
│   │   ├── db/                    # MongoDB connector and Schemas
│   │   ├── middleware/            # Auth JWT validation middleware
│   │   ├── routes/                # REST API routes
│   │   ├── app.ts                 # Express App setup
│   │   └── index.ts               # Server entry point (Port 3001)
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                      # Frontend App (Vite React + Electron Wrapper)
│   ├── src/
│   │   ├── main/                  # Electron Main Process (desktop window orchestration)
│   │   │   └── main.ts
│   │   └── renderer/              # Electron Renderer Process (React client application)
│   │       ├── components/        # UI components (EditorPanel, SessionsPanel, AuthPanel)
│   │       ├── hooks/             # Custom state & event hooks (useAuth, useSessionLibrary)
│   │       ├── services/          # REST Client API layer
│   │       ├── types/             # Shared TypeScript type definitions
│   │       ├── App.tsx            # Main client router and view orchestrator
│   │       └── styles.css         # Styling system
│   ├── package.json
│   ├── tsconfig.renderer.json     # TypeScript config for client
│   ├── tsconfig.main.json         # TypeScript config for Electron process
│   └── vite.config.ts
│
├── ml-service/                    # Python-based ML Inference & Training Engine
│   ├── app/
│   │   ├── main.py                # Prediction and training service handler (Port 8001)
│   │   ├── schemas.py             # Schema parsing utilities
│   │   └── scoring.py             # ML/Heuristic classification algorithms
│   ├── data/
│   │   └── pretrained_dataset.jsonl # 600 pre-trained human/AI typing profiles
│   └── requirements.txt
│
├── .mongo-data/                   # Local MongoDB data directory
├── package.json                   # Root package manager (NPM workspaces)
└── handoff.md                     # This handoff documentation
```

---

## 🛠️ Core Features

1. **Distraction-Free Writing Editor:** Minimalist interface, live word counts, auto-save, and custom session titles.
2. **Keyboard Activity Timing Capture:** Measures millisecond-level key-down hold times and flight gap times (key-up to next key-down).
3. **Paste Event Detection:** Monitors copy-paste events, tracking total characters inserted, event count, and speed indicators.
4. **Interactive Session Library:** Save, search, view revisions history, generate authenticity report details, and delete sessions cleanly.
5. **Authenticity Reports:** Performs heuristics analysis dynamically weighted by keystroke patterns and runs parallel ML classification.
6. **Electron Desktop Integration:** Native desktop application container linking to the active web renderer.
7. **Pre-Trained & Dynamic ML Pipeline:** Pre-trained on 600 simulated human/AI typing profiles. Allows live-labeling of sessions inside the UI and dynamic in-memory retraining of the active model.

---

## ⚙️ Architecture & Data Flow

### 1. Frontend (Keystroke & Paste Capture)
* **Keystroke Hook (`useKeystrokeTiming`):** Captures individual keypresses. It computes:
  * **Hold Time:** The duration a key is held down (`key_up_time - key_down_time`).
  * **Flight Gap:** The duration between key releases and subsequent key presses.
* **Paste Hook (`usePasteDetection`):** Listens to paste events on the writing text-area. It extracts the pasted text length and logs the timestamps.
* **Auto-Save & Priming (`useWritingSession`):** Auto-saves session content and summaries to the database every 1.2 seconds if changes are detected. When opening an existing session, it primes the hooks with the session's recorded metrics.

### 2. Backend API Server (Node/Express)
* Connects to local MongoDB (`port 27017`, db: `vi-notes`).
* Authenticates users via JWT (`authMiddleware`).
* Manages writing session CRUD operations (`writingSessionController`).
* Interacts with the Python ML Service for inference predictions and model retraining.

### 3. ML Inference & Training Service (Python/FastAPI)
* Evaluates session data using five timing and syntax characteristics:
  * **`pasteFraction`**: The proportion of text inserted via copy-paste.
  * **`keystrokesPerChar`**: The ratio of key presses to the total document length.
  * **`timingCoverage`**: Measures the regularity of keystroke intervals.
  * **`sentenceLenVariance`**: Detects structure patterns (AI models usually write sentences of highly uniform lengths; humans vary widely).
  * **`vocabDiversity`**: Type-token ratio indicating vocabulary complexity.
* **Retraining Pipeline:** Merges user-labeled sessions from MongoDB with the 600 baseline profiles (`pretrained_dataset.jsonl`), trains a Logistic Regression classifier, and hot-reloads the weights dynamically in-memory.

---

## 🚀 Running the Project

Ensure you have **Node.js**, **Python 3.8+**, and **MongoDB** installed.

### 1. Database
Start your local MongoDB instance pointing to the data directory:
```powershell
& "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath "d:\VI-Notes\.mongo-data" --port 27017
```

### 2. Backend Server
Runs the Express API (listens on `http://localhost:3001`):
```powershell
npm run dev:backend
```

### 3. ML Inference Service
Start the Python prediction microservice (listens on `http://localhost:8001`):
```powershell
# In ml-service/ directory
pip install -r requirements.txt
python -m app.main
```

### 4. Running the Client Applications

#### A. Web Application (Browser)
Vite dev server starts on `http://localhost:5173`:
```powershell
npm run dev:web
```

#### B. Native Desktop Application (Electron)
Launches the native Electron container:
```powershell
$env:VITE_DEV_SERVER_URL="http://localhost:5173"; npm run dev:electron
```

#### C. Packaging Portable Desktop Executable (Electron-Builder)
Generates a standalone, ready-to-run `.exe` for distribution:
```powershell
# For local testing (connects to localhost:3001)
npm run package

# For production deployment (connects to your cloud API base)
$env:VITE_API_BASE="https://api.yourdomain.com"; npm run package
```
The packaged executable will be generated at `frontend/dist/packaged/Vi-Notes 0.1.0.exe`.
