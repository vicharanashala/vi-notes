# 🚀 Vi-Notes Public Web Deployment Guide (0 Rupees / Free)

This guide walks you through deploying the Vi-Notes platform as a fully public website and backend system at **0 cost** (Free Tier).

---

## 🏗️ Deployment Architecture

```text
┌─────────────────┐       HTTPS       ┌──────────────────┐
│   Vercel Web    │ ────────────────> │  Render Backend  │
│  (React Site)   │                   │   (Node.js API)  │
└─────────────────┘                   └──────────────────┘
                                                │
                                    Intranet    ▼
                                      HTTP    ┌──────────────────┐
                                              │    Render ML     │
                                              │ (Python Service) │
                                              └──────────────────┘
                                                │
                                      HTTPS     ▼
                                              ┌──────────────────┐
                                              │  MongoDB Atlas   │
                                              │  (Cloud Database)│
                                              └──────────────────┘
```

---

## 1. Cloud Database Setup (MongoDB Atlas) - Free
1. Sign up at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Create an **M0 (Free)** Shared Cluster.
3. In **Database Access**, create a user (e.g. username: `sarvan`, password: `yourpassword`).
4. In **Network Access**, click **Add IP Address** -> select **Allow Access from Anywhere** (`0.0.0.0/0`).
5. Click **Connect** -> **Drivers**, and copy your connection string:
   `mongodb+srv://sarvan:yourpassword@cluster0.xxxx.mongodb.net/vi-notes?retryWrites=true&w=majority`

---

## 2. Python ML Service Setup (Render) - Free
1. Sign up on [Render](https://render.com).
2. Create a new **Web Service**, connect your GitHub repo, and configure:
   * **Name:** `vi-notes-ml`
   * **Runtime:** `Python`
   * **Root Directory:** `ml-service`
   * **Build Command:** `pip install -r requirements.txt`
   * **Start Command:** `python -m app.main`
   * **Instance Type:** `Free` (0 Rupees)
3. Add the following environment variable under **Environment**:
   * `PORT` = `8001`
4. Click **Deploy**. Note the URL generated (e.g. `https://vi-notes-ml.onrender.com`).

---

## 3. Node.js Backend API Setup (Render) - Free
1. In Render, create a new **Web Service** and connect your GitHub repo:
   * **Name:** `vi-notes-backend`
   * **Runtime:** `Node`
   * **Root Directory:** `backend`
   * **Build Command:** `npm install && npm run build`
   * **Start Command:** `node dist/index.js`
   * **Instance Type:** `Free` (0 Rupees)
2. Add the following environment variables under **Environment**:
   * `MONGO_URL` = (Your MongoDB connection string from Step 1)
   * `ML_SERVICE_URL` = (Your Render ML Service URL from Step 2)
   * `PORT` = `3001`
   * `JWT_SECRET` = (Any random secret key string)
3. Click **Deploy**. Note the URL generated (e.g. `https://vi-notes-backend.onrender.com`).

---

## 4. React Frontend Website Setup (Vercel) - Free
1. Sign up on [Vercel](https://vercel.com).
2. Click **Add New** -> **Project**, and connect your GitHub repo.
3. Configure the build parameters:
   * **Root Directory:** `frontend`
   * **Framework Preset:** `Vite`
   * **Build Command:** `npm run build`
   * **Output Directory:** `dist/renderer`
4. Expand the **Environment Variables** section and add:
   * `VITE_API_BASE` = (Your Render Backend URL from Step 3, e.g. `https://vi-notes-backend.onrender.com`)
5. Click **Deploy**. Vercel will build your static files and generate your live website link!

---

## ⚙️ Packaged Desktop App (Optional)
If you want to compile a portable `.exe` desktop application that connects to your live website database:
```powershell
$env:VITE_API_BASE="https://vi-notes-backend.onrender.com"; npm run package
```
