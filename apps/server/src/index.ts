import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { z } from "zod";
import type {
  SessionCreateRequest,
  SessionEventsRequest,
  SessionFinalizeRequest,
  WritingEvent
} from "@vi-notes/shared";
import { SessionModel } from "./models/session.js";
import { ReportModel } from "./models/report.js";
import { createAuthenticityReport } from "./services/analysis.js";

const envPaths = [
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "apps/server/.env"),
  path.resolve(process.cwd(), "../../.env")
];

for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, override: false });
  }
}

const app = express();
const port = Number(process.env.PORT || 4000);
const portFallbackAttempts = Number(process.env.PORT_FALLBACK_ATTEMPTS || 10);
const mongoUri = process.env.MONGODB_URI;
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const allowedOrigins = clientOrigin
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }

      const isConfigured = allowedOrigins.includes(origin);
      const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);

      if (isConfigured || isLocalhost) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin ${origin} is not allowed by CORS`));
    }
  })
);
app.use(express.json({ limit: "1mb" }));

const createSessionSchema = z.object({
  userId: z.string().trim().min(1).max(120).optional(),
  title: z.string().trim().min(1).max(180).optional()
});

const eventSchema = z.object({
  timestamp: z.number().int().positive(),
  eventType: z.enum(["keydown", "delete", "paste", "cursor-move", "focus", "blur"]),
  charClass: z.enum(["letter", "digit", "whitespace", "punctuation", "other"]).optional(),
  deltaChars: z.number().int().optional(),
  cursorPosition: z.number().int().min(0).optional(),
  pastedChars: z.number().int().min(0).optional()
});

const appendEventsSchema = z.object({
  events: z.array(eventSchema).min(1).max(5000)
});

const finalizeSchema = z.object({
  text: z.string().min(1).max(50000)
});

app.get("/", (_req, res) => {
  res.json({
    service: "vi-notes-server",
    docs: {
      health: "/health",
      createSession: "POST /api/sessions",
      appendEvents: "POST /api/sessions/:sessionId/events",
      finalizeSession: "POST /api/sessions/:sessionId/finalize",
      getReport: "GET /api/reports/:reportId"
    }
  });
});

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "vi-notes-server" });
});

app.post("/api/sessions", async (req, res) => {
  const parsed = createSessionSchema.safeParse(req.body as SessionCreateRequest);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request payload", details: parsed.error.flatten() });
  }

  const session = await SessionModel.create({
    userId: parsed.data.userId,
    title: parsed.data.title,
    events: [],
    status: "active"
  });

  return res.status(201).json({
    sessionId: session.id,
    createdAt: session.createdAt.toISOString()
  });
});

app.post("/api/sessions/:sessionId/events", async (req, res) => {
  const parsed = appendEventsSchema.safeParse(req.body as SessionEventsRequest);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid event payload", details: parsed.error.flatten() });
  }

  const session = await SessionModel.findById(req.params.sessionId);
  if (!session) {
    return res.status(404).json({ error: "Session not found" });
  }

  if (session.status !== "active") {
    return res.status(409).json({ error: "Session is already finalized" });
  }

  const sanitizedEvents = parsed.data.events.sort((a, b) => a.timestamp - b.timestamp) as WritingEvent[];
  session.events.push(...sanitizedEvents);
  await session.save();

  return res.status(202).json({ accepted: sanitizedEvents.length, totalEvents: session.events.length });
});

app.post("/api/sessions/:sessionId/finalize", async (req, res) => {
  const parsed = finalizeSchema.safeParse(req.body as SessionFinalizeRequest);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid finalize payload", details: parsed.error.flatten() });
  }

  const session = await SessionModel.findById(req.params.sessionId);
  if (!session) {
    return res.status(404).json({ error: "Session not found" });
  }

  if (session.status !== "active") {
    return res.status(409).json({ error: "Session already finalized" });
  }

  session.status = "finalized";
  session.finalText = parsed.data.text;
  session.finalizedAt = new Date();
  await session.save();

  const normalizedEvents: WritingEvent[] = session.events.map((event) => ({
    timestamp: event.timestamp,
    eventType: event.eventType,
    ...(event.charClass ? { charClass: event.charClass } : {}),
    ...(event.deltaChars !== undefined && event.deltaChars !== null ? { deltaChars: event.deltaChars } : {}),
    ...(event.cursorPosition !== undefined && event.cursorPosition !== null
      ? { cursorPosition: event.cursorPosition }
      : {}),
    ...(event.pastedChars !== undefined && event.pastedChars !== null
      ? { pastedChars: event.pastedChars }
      : {})
  }));

  const reportPayload = createAuthenticityReport(normalizedEvents, parsed.data.text);
  const report = await ReportModel.create({
    sessionId: session.id,
    ...reportPayload
  });

  return res.status(201).json({
    reportId: report.id,
    confidenceScore: report.confidenceScore,
    classification: report.classification
  });
});

app.get("/api/reports/:reportId", async (req, res) => {
  const report = await ReportModel.findById(req.params.reportId).lean();
  if (!report) {
    return res.status(404).json({ error: "Report not found" });
  }

  return res.json({
    id: report._id.toString(),
    sessionId: report.sessionId,
    createdAt: report.createdAt.toISOString(),
    confidenceScore: report.confidenceScore,
    classification: report.classification,
    indicators: report.indicators,
    suspiciousSegments: report.suspiciousSegments,
    breakdown: report.breakdown
  });
});

function listenOnAvailablePort(startPort: number, retries: number): Promise<number> {
  return new Promise((resolve, reject) => {
    const tryListen = (candidatePort: number, retriesLeft: number): void => {
      const server = app.listen(candidatePort);

      server.once("listening", () => {
        resolve(candidatePort);
      });

      server.once("error", (error: NodeJS.ErrnoException) => {
        if (error.code === "EADDRINUSE" && retriesLeft > 0) {
          console.warn(
            `Port ${candidatePort} is already in use. Retrying on port ${candidatePort + 1}.`
          );
          tryListen(candidatePort + 1, retriesLeft - 1);
          return;
        }

        reject(error);
      });
    };

    tryListen(startPort, retries);
  });
}

async function bootstrap(): Promise<void> {
  if (!mongoUri) {
    throw new Error("MONGODB_URI is required. Set it in .env or your shell environment.");
  }

  await mongoose.connect(mongoUri);
  console.log(`Connected to MongoDB at ${mongoUri}`);

  const shutdown = async () => {
    await mongoose.disconnect();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  const activePort = await listenOnAvailablePort(port, portFallbackAttempts);
  console.log(`vi-notes-server listening on http://localhost:${activePort}`);
}

bootstrap().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
