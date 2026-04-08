require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { buildReport } = require("./analyzer.js");
const { connectToDatabase } = require("./db");
const User = require("./models/user");
const WritingSession = require("./models/writingSession");
const { comparePassword, hashPassword, sanitizeUser, signToken } = require("./auth");
const { authenticate } = require("./middleware/authenticate");

const app = express();
const port = process.env.VI_NOTES_PORT || 4173;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

function isValidEmail(email) {
  return /\S+@\S+\.\S+/.test(email);
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function validateAuthPayload(email, password) {
  if (!email || !password) {
    return "Email and password are required";
  }

  if (!isValidEmail(email)) {
    return "Enter a valid email address";
  }

  if (password.length < 6) {
    return "Password must be at least 6 characters";
  }

  return null;
}

function serializeSession(session) {
  return {
    id: session._id.toString(),
    text: session.text,
    events: session.events,
    startedAt: session.startedAt,
    endedAt: session.endedAt,
    report: session.report,
    createdAt: session.createdAt
  };
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email || "");
    const password = req.body?.password || "";
    const validationError = validateAuthPayload(email, password);

    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: "Email is already registered" });
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({ email, passwordHash });
    const token = signToken(user);

    return res.status(201).json({
      token,
      user: sanitizeUser(user)
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to register user",
      details: error instanceof Error ? error.message : "unknown"
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email || "");
    const password = req.body?.password || "";

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const passwordMatches = await comparePassword(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = signToken(user);

    return res.json({
      token,
      user: sanitizeUser(user)
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to log in",
      details: error instanceof Error ? error.message : "unknown"
    });
  }
});

app.get("/api/auth/me", authenticate, (req, res) => {
  res.json({ user: req.user });
});

app.post("/api/analyze", (req, res) => {
  try {
    const report = buildReport(req.body || {});
    res.json(report);
  } catch (error) {
    res.status(500).json({
      error: "Failed to analyze session",
      details: error instanceof Error ? error.message : "unknown"
    });
  }
});

app.get("/api/sessions", authenticate, async (req, res) => {
  try {
    const sessions = await WritingSession.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(25);
    return res.json({
      sessions: sessions.map(serializeSession)
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to load sessions",
      details: error instanceof Error ? error.message : "unknown"
    });
  }
});

app.post("/api/sessions", authenticate, async (req, res) => {
  try {
    const payload = req.body || {};
    const text = typeof payload.text === "string" ? payload.text : "";

    if (text.trim().length < 20) {
      return res.status(400).json({ error: "Write at least 20 characters before saving a session" });
    }

    const report = buildReport(payload);
    const session = await WritingSession.create({
      userId: req.user.id,
      text,
      events: Array.isArray(payload.events) ? payload.events : [],
      startedAt: payload.startedAt || Date.now(),
      endedAt: payload.endedAt || Date.now(),
      report
    });

    return res.status(201).json({
      session: serializeSession(session)
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to save session",
      details: error instanceof Error ? error.message : "unknown"
    });
  }
});

let serverInstance;

async function startServer() {
  await connectToDatabase();

  if (serverInstance) {
    return serverInstance;
  }

  serverInstance = app.listen(port, () => {
    const mode = require.main === module ? "running" : "booted (embedded)";
    console.log(`Vi-Notes analysis service ${mode} on http://localhost:${port}`);
  });

  return serverInstance;
}

startServer().catch((error) => {
  console.error("Failed to start Vi-Notes server", error);
  process.exit(1);
});

module.exports = app;
