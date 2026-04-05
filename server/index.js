const express = require("express");
const cors = require("cors");
const { extractFeatures } = require("./feature-engine/extractFeatures");
const { detectBehavior } = require("./detection-engine/detectBehavior");
const {
  createBaseline,
  updateBaseline,
  compareToBaseline,
  getBaselineSummary
} = require("./baseline/baselineService");
const { connect } = require("./database/models");
const dbService = require("./database/service");

const app = express();

// Connect to database on startup
let dbConnected = false;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', database: dbConnected ? 'connected' : 'disconnected' });
});

connect().then(connected => {
  dbConnected = connected;
  app.listen(5000, () => {
    console.log("Server running on port 5000");
  });
}).catch(error => {
  console.error('Failed to initialize server:', error);
  process.exit(1);
});

app.post("/session/start", async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "userId required" });
    }

    const sessionId = `${userId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const session = await dbService.sessions.create({
      sessionId,
      userId,
      startTime: new Date(),
      status: "active"
    });

    const baselineSummary = dbConnected
      ? await dbService.baselines.getSummary(userId)
      : getBaselineSummary(createBaseline());

    console.log(`Session started: ${sessionId}`);

    res.json({
      status: "ok",
      sessionId: sessionId,
      baseline: baselineSummary
    });
  } catch (error) {
    console.error('Failed to start session:', error);
    res.status(500).json({ error: "Failed to start session" });
  }
});

app.post("/session/end", async (req, res) => {
  try {
    const { sessionId, content } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: "sessionId required" });
    }

    const session = await dbService.sessions.getById(sessionId);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    const endTime = new Date();
    const duration = endTime - new Date(session.startTime);

    const updatedSession = await dbService.sessions.update(sessionId, {
      endTime,
      status: "completed",
      duration,
      content: content || ""
    });

    const baselineSummary = dbConnected
      ? await dbService.baselines.getSummary(session.userId)
      : getBaselineSummary(createBaseline());

    console.log(`Session ended: ${sessionId}`);

    res.json({
      status: "ok",
      session: {
        sessionId,
        userId: session.userId,
        duration,
        eventCount: updatedSession.eventCount,
        startTime: session.startTime,
        endTime
      },
      finalBaseline: baselineSummary
    });
  } catch (error) {
    console.error('Failed to end session:', error);
    res.status(500).json({ error: "Failed to end session" });
  }
});

app.post("/events/batch", async (req, res) => {
  try {
    const { events } = req.body || {};

    if (!events || !Array.isArray(events)) {
      return res.status(400).json({
        error: "Invalid events array",
        received: req.body
      });
    }



    const sessionId = events[0]?.sessionId;
    const userId = sessionId?.split('-')[0] || 'anonymous';

    if (sessionId && dbConnected) {
      await dbService.sessions.incrementEventCount(sessionId, events.length);
    }

    // Extract features from events
    const features = extractFeatures(events);

    // Detect behavioral patterns
    const detection = detectBehavior(features);

    console.log("Extracted features:", {
      avgDelay: features.avgDelay,
      stdDeviation: features.stdDeviation,
      pauseCount: features.pauseCount,
      backspaceRate: features.backspaceRate,
      pasteRatio: features.pasteRatio,
      sampleSize: features.sampleSize,
    });



    let baselineComparison = { isAnomalous: false, confidence: 0 };
    let baselineSummary = getBaselineSummary(createBaseline());

    if (dbConnected) {
      const currentBaseline = await dbService.baselines.getByUserId(userId);
      if (currentBaseline) {
        baselineComparison = compareToBaseline(currentBaseline, features);
        await dbService.baselines.update(userId, features);
      } else {
        await dbService.baselines.create(userId, features);
      }
      baselineSummary = await dbService.baselines.getSummary(userId);
    } else {
      let baseline = userBaselines.get(userId);
      if (!baseline) {
        baseline = createBaseline();
        baseline.userId = userId;
        userBaselines.set(userId, baseline);
      }
      baselineComparison = compareToBaseline(baseline, features);
      const updatedBaseline = updateBaseline(baseline, features);
      userBaselines.set(userId, updatedBaseline);
      baselineSummary = getBaselineSummary(updatedBaseline);
    }



    if (dbConnected && sessionId) {
      await dbService.events.batchCreate(sessionId, events);
    }

    res.json({
      status: "ok",
      features: features,
      detection: detection,
      baseline: {
        comparison: baselineComparison,
        summary: baselineSummary
      }
    });
  } catch (error) {
    console.error('Failed to process event batch:', error);
    res.status(500).json({ error: "Failed to process events" });
  }
});

app.get("/report/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({ error: "sessionId required" });
    }

    if (!dbConnected) {
      return res.status(503).json({ error: "Database not available" });
    }

    const session = await dbService.sessions.getById(sessionId);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    const events = await dbService.events.getBySessionId(sessionId);
    const features = extractFeatures(events);
    const wordCount = (session.content || "").trim().split(/\s+/).filter(w => w.length > 0).length;
    const detection = detectBehavior(features, wordCount);
    const baseline = await dbService.baselines.getByUserId(session.userId);
    const baselineComparison = baseline ? compareToBaseline(baseline, features) : null;

    const report = {
      sessionId,
      userId: session.userId,
      sessionInfo: {
        startTime: session.startTime,
        endTime: session.endTime,
        duration: session.duration,
        eventCount: session.eventCount,
        status: session.status
      },
      analysis: {
        features,
        detection,
        baselineComparison,
        overallRisk: detection.confidence === "low" ? "high" : detection.confidence === "medium" ? "medium" : "low",
        confidence: typeof detection.confidence === "string"
          ? detection.confidence
          : baselineComparison?.confidence || "unknown"
      },
      events: events.length,
      generatedAt: new Date().toISOString()
    };

    console.log(`Report generated: ${sessionId}`);

    res.json({
      status: "ok",
      report
    });
  } catch (error) {
    console.error('Failed to generate report:', error);
    res.status(500).json({ error: "Failed to generate report" });
  }
});