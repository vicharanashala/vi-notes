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

// Test route
app.get('/health', (req, res) => {
  console.log('🔍 Health check requested');
  res.json({ status: 'ok', database: dbConnected ? 'connected' : 'disconnected' });
});

// Initialize database connection
connect().then(connected => {
  dbConnected = connected;
  if (connected) {
    console.log('✅ Connected to MongoDB');
  } else {
    console.log('❌ MongoDB connection failed - using fallback mode');
  }

  // Start server after database connection attempt
  app.listen(5000, () => {
    console.log("🚀 Server running on port 5000");
    if (connected) {
      console.log('🚀 Server ready with database integration');
    } else {
      console.log('⚠️  Server running without database - using fallback mode');
    }
  });
}).catch(error => {
  console.error('💥 Failed to initialize server:', error);
  process.exit(1);
});

/**
 * POST /session/start
 * Initialize a new typing session
 */
app.post("/session/start", async (req, res) => {
  console.log('🔍 Session start requested:', req.body);
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "userId required" });
    }

    const sessionId = `${userId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Create session in database
    const session = await dbService.sessions.create({
      sessionId,
      userId,
      startTime: new Date(),
      status: "active"
    });

    // Get baseline summary
    const baselineSummary = dbConnected
      ? await dbService.baselines.getSummary(userId)
      : getBaselineSummary(createBaseline());

    console.log(`\n📝 Session started: ${sessionId} for user ${userId}`);

    res.json({
      status: "ok",
      sessionId: sessionId,
      baseline: baselineSummary
    });
  } catch (error) {
    console.error('❌ Failed to start session:', error);
    res.status(500).json({ error: "Failed to start session" });
  }
});

/**
 * POST /session/end
 * Finalize a typing session and generate report
 */
app.post("/session/end", async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: "sessionId required" });
    }

    // Get session from database
    const session = await dbService.sessions.getById(sessionId);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    // Update session with end time
    const endTime = new Date();
    const duration = endTime - new Date(session.startTime);

    const updatedSession = await dbService.sessions.update(sessionId, {
      endTime,
      status: "completed",
      duration
    });

    // Get final baseline state
    const baselineSummary = dbConnected
      ? await dbService.baselines.getSummary(session.userId)
      : getBaselineSummary(createBaseline());

    console.log(`\n✅ Session ended: ${sessionId}`);
    console.log(`Duration: ${Math.round(duration / 1000)}s, Events: ${updatedSession.eventCount}`);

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
    console.error('❌ Failed to end session:', error);
    res.status(500).json({ error: "Failed to end session" });
  }
});

/**
 * POST /events/batch
 * Receives event batch from client, extracts features, stores for analysis
 */
app.post("/events/batch", async (req, res) => {
  try {
    const { events } = req.body || {};

    if (!events || !Array.isArray(events)) {
      return res.status(400).json({
        error: "Invalid events array",
        received: req.body
      });
    }

    console.log(`\n📦 Received batch with ${events.length} events`);

    // Extract session ID and user ID
    const sessionId = events[0]?.sessionId;
    const userId = sessionId?.split('-')[0] || 'anonymous';

    if (sessionId && dbConnected) {
      // Update session event count in database
      await dbService.sessions.incrementEventCount(sessionId, events.length);
    }

    // Extract features from events
    const features = extractFeatures(events);

    // Detect behavioral patterns
    const detection = detectBehavior(features);

    console.log("📊 Extracted features:", {
      avgDelay: features.avgDelay,
      stdDeviation: features.stdDeviation,
      pauseCount: features.pauseCount,
      backspaceRate: features.backspaceRate,
      pasteRatio: features.pasteRatio,
      sampleSize: features.sampleSize,
    });

    console.log("🔍 Detection result:", {
      score: detection.score,
      confidence: detection.confidence,
      flags: detection.flags,
      explanation: detection.explanation,
    });

    // Handle baseline comparison and updates
    let baselineComparison = { isAnomalous: false, confidence: 0 };
    let baselineSummary = getBaselineSummary(createBaseline());

    if (dbConnected) {
      // Get current baseline from database
      const currentBaseline = await dbService.baselines.getByUserId(userId);

      if (currentBaseline) {
        // Compare with existing baseline
        baselineComparison = compareToBaseline(currentBaseline, features);
        // Update baseline with new data
        await dbService.baselines.update(userId, features);
      } else {
        // Create new baseline
        await dbService.baselines.create(userId, features);
      }

      // Get updated baseline summary
      baselineSummary = await dbService.baselines.getSummary(userId);
    } else {
      // Fallback to in-memory baseline handling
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

    console.log("📈 Baseline comparison:", {
      userId: userId,
      isAnomalous: baselineComparison.isAnomalous,
      confidence: baselineComparison.confidence,
      anomalousFeatures: baselineComparison.stats?.anomalousFeatures || 0
    });

    // Store events in database if connected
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
    console.error('❌ Failed to process event batch:', error);
    res.status(500).json({ error: "Failed to process events" });
  }
});

/**
 * GET /report/:sessionId
 * Retrieve comprehensive behavior analysis report for a session
 */
app.get("/report/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({ error: "sessionId required" });
    }

    if (!dbConnected) {
      return res.status(503).json({ error: "Database not available" });
    }

    // Get session details
    const session = await dbService.sessions.getById(sessionId);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    // Get all events for this session
    const events = await dbService.events.getBySessionId(sessionId);

    // Extract features from all session events
    const features = extractFeatures(events);

    // Get detection results
    const detection = detectBehavior(features);

    // Get baseline comparison
    const baseline = await dbService.baselines.getByUserId(session.userId);
    const baselineComparison = baseline ? compareToBaseline(baseline, features) : null;

    // Generate comprehensive report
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
        overallRisk: detection.score > 0.7 ? "high" : detection.score > 0.4 ? "medium" : "low",
        confidence: Math.max(detection.confidence, baselineComparison?.confidence || 0)
      },
      events: events.length,
      generatedAt: new Date().toISOString()
    };

    console.log(`\n📋 Generated report for session: ${sessionId}`);

    res.json({
      status: "ok",
      report
    });
  } catch (error) {
    console.error('❌ Failed to generate report:', error);
    res.status(500).json({ error: "Failed to generate report" });
  }
});