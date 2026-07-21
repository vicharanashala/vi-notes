import type { RequestHandler, Response } from "express";
import { ObjectId, WithId } from "mongodb";
import { getCollections, type WritingSessionDocument } from "../db/mongo.js";
import type { AuthenticatedRequest } from "../middleware/authMiddleware.js";

type TimingSummary = {
  totalKeystrokes: number;
  avgHoldMs: number | null;
  avgGapMs: number | null;
};

type PasteSummary = {
  totalEvents: number;
  totalChars: number;
};

type WritingSessionPayload = {
  title?: string;
  content: string;
  wordCount: number;
  timingSummary: TimingSummary;
  pasteSummary: PasteSummary;
  label?: "human" | "ai" | "unknown";
};

type MlPredictResponse = {
  service: string;
  modelVersion: string;
  ready: boolean;
  label: "High" | "Mixed" | "Low";
  authenticityScore: number;
  explanation: string;
  recommendation: string;
  features: {
    pasteFraction: number;
    keystrokesPerChar: number;
    timingCoverage: number;
    sentenceLenVariance: number;
    vocabDiversity: number;
    avgGapMs: number | null;
    avgHoldMs: number | null;
    sentenceCount: number;
    charCount: number;
    wordCount: number;
  };
  signals: Array<{
    signal: string;
    weight: number;
    score: number;
    note: string;
  }>;
};

type ParseResult = { value: WritingSessionPayload } | { error: string };

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const isNullableNumber = (value: unknown): value is number | null =>
  value === null || isNumber(value);

const parsePayload = (body: unknown): ParseResult => {
  if (!body || typeof body !== "object") {
    return { error: "Session payload is required." };
  }
  const payload = body as Partial<WritingSessionPayload>;

  const title = typeof payload.title === "string" ? payload.title : undefined;
  const content = payload.content;
  if (typeof content !== "string") {
    return { error: "Content is required." };
  }
  const wordCount = payload.wordCount;
  if (!isNumber(wordCount)) {
    return { error: "Word count is required." };
  }
  if (!payload.timingSummary || typeof payload.timingSummary !== "object") {
    return { error: "Timing summary is required." };
  }
  if (!payload.pasteSummary || typeof payload.pasteSummary !== "object") {
    return { error: "Paste summary is required." };
  }

  const timingSummary = payload.timingSummary as Partial<TimingSummary>;
  const totalKeystrokes = timingSummary.totalKeystrokes;
  if (!isNumber(totalKeystrokes)) {
    return { error: "Timing total is required." };
  }
  const avgHoldMs = timingSummary.avgHoldMs ?? null;
  if (!isNullableNumber(avgHoldMs)) {
    return { error: "Timing average hold must be a number or null." };
  }
  const avgGapMs = timingSummary.avgGapMs ?? null;
  if (!isNullableNumber(avgGapMs)) {
    return { error: "Timing average gap must be a number or null." };
  }

  const pasteSummary = payload.pasteSummary as Partial<PasteSummary>;
  const totalEvents = pasteSummary.totalEvents;
  if (!isNumber(totalEvents)) {
    return { error: "Paste total events is required." };
  }
  const totalChars = pasteSummary.totalChars;
  if (!isNumber(totalChars)) {
    return { error: "Paste total chars is required." };
  }

  const label =
    payload.label === "human" || payload.label === "ai" || payload.label === "unknown"
      ? payload.label
      : undefined;

  return {
    value: {
      title,
      content,
      wordCount,
      timingSummary: {
        totalKeystrokes,
        avgHoldMs,
        avgGapMs
      },
      pasteSummary: {
        totalEvents,
        totalChars
      },
      label
    }
  };
};

const toSessionResponse = (session: WithId<WritingSessionDocument>) => ({
  id: session._id.toHexString(),
  title: session.title ?? "Untitled Session",
  content: session.content,
  wordCount: session.wordCount,
  timingSummary: session.timingSummary,
  pasteSummary: session.pasteSummary,
  createdAt: session.createdAt,
  updatedAt: session.updatedAt,
  revisionCount: session.revisionCount ?? 1,
  saveHistory: session.saveHistory ?? [],
  label: session.label ?? "unknown"
});

const ML_SERVICE_URL = process.env.ML_SERVICE_URL ?? "http://127.0.0.1:8001";

const buildMlPayload = (session: WithId<WritingSessionDocument>) => ({
  sessionId: session._id.toHexString(),
  content: session.content,
  wordCount: session.wordCount,
  timingSummary: session.timingSummary,
  pasteSummary: session.pasteSummary
});

const fetchMlPrediction = async (
  session: WithId<WritingSessionDocument>
): Promise<MlPredictResponse | null> => {
  try {
    const response = await fetch(`${ML_SERVICE_URL}/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(buildMlPayload(session))
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json().catch(() => null)) as MlPredictResponse | null;
    return data;
  } catch (error) {
    console.warn("ML service unavailable", error);
    return null;
  }
};

export const createWritingSession: RequestHandler = async (req, res) => {
  const authedReq = req as AuthenticatedRequest;
  const parsed = parsePayload(req.body);
  if ("error" in parsed) {
    return res.status(400).json({ error: parsed.error });
  }

  const { writingSessionsCollection } = getCollections();
  const now = new Date().toISOString();
  const document: WritingSessionDocument = {
    userId: authedReq.user._id,
    title: parsed.value.title ?? "Untitled Session",
    content: parsed.value.content,
    wordCount: parsed.value.wordCount,
    timingSummary: parsed.value.timingSummary,
    pasteSummary: parsed.value.pasteSummary,
    createdAt: now,
    updatedAt: now,
    revisionCount: 1,
    saveHistory: [now],
    label: parsed.value.label ?? "unknown"
  };

  const result = await writingSessionsCollection.insertOne(document);
  return res
    .status(201)
    .json({ id: result.insertedId.toHexString(), createdAt: now, updatedAt: now });
};

export const updateWritingSession: RequestHandler = async (req, res) => {
  const authedReq = req as AuthenticatedRequest;
  const sessionId = req.params.id;
  if (!ObjectId.isValid(sessionId)) {
    return res.status(400).json({ error: "Invalid session id." });
  }

  const parsed = parsePayload(req.body);
  if ("error" in parsed) {
    return res.status(400).json({ error: parsed.error });
  }

  const { writingSessionsCollection } = getCollections();
  const updatedAt = new Date().toISOString();
  const result = await writingSessionsCollection.updateOne(
    { _id: new ObjectId(sessionId), userId: authedReq.user._id },
    {
      $set: {
        title: parsed.value.title,
        content: parsed.value.content,
        wordCount: parsed.value.wordCount,
        timingSummary: parsed.value.timingSummary,
        pasteSummary: parsed.value.pasteSummary,
        updatedAt,
        label: parsed.value.label ?? "unknown"
      },
      $inc: {
        revisionCount: 1
      },
      $push: {
        saveHistory: {
          $each: [updatedAt],
          $slice: -50
        }
      }
    }
  );

  if (!result.matchedCount) {
    return res.status(404).json({ error: "Session not found." });
  }

  return res.json({ id: sessionId, updatedAt });
};

export const listWritingSessions: RequestHandler = async (req, res) => {
  const authedReq = req as AuthenticatedRequest;
  const { writingSessionsCollection } = getCollections();
  const sessions = await writingSessionsCollection
    .find({ userId: authedReq.user._id })
    .sort({ updatedAt: -1 })
    .limit(20)
    .toArray();

  console.log(`[API] listWritingSessions user: ${authedReq.user.email}, count: ${sessions.length}`);

  return res.json({
    sessions: sessions.map((session) => ({
      id: session._id.toHexString(),
      title: session.title ?? "Untitled Session",
      wordCount: session.wordCount,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
      revisionCount: session.revisionCount ?? 1
    }))
  });
};

export const getWritingSession: RequestHandler = async (req, res) => {
  const authedReq = req as AuthenticatedRequest;
  const sessionId = req.params.id;
  if (!ObjectId.isValid(sessionId)) {
    return res.status(400).json({ error: "Invalid session id." });
  }

  const { writingSessionsCollection } = getCollections();
  const session = await writingSessionsCollection.findOne({
    _id: new ObjectId(sessionId),
    userId: authedReq.user._id
  });

  if (!session) {
    return res.status(404).json({ error: "Session not found." });
  }

  return res.json({ session: toSessionResponse(session) });
};

export const generateSessionReport: RequestHandler = async (req, res) => {
  const authedReq = req as AuthenticatedRequest;
  const sessionId = req.params.id;
  if (!ObjectId.isValid(sessionId)) {
    return res.status(400).json({ error: "Invalid session id." });
  }

  const { writingSessionsCollection } = getCollections();
  const session = await writingSessionsCollection.findOne({
    _id: new ObjectId(sessionId),
    userId: authedReq.user._id
  });

  if (!session) {
    return res.status(404).json({ error: "Session not found." });
  }

  // Lazy import analyzer to keep concerns separated
  const { analyzeSession } = await import("../analysis/heuristics.js");
  const report = analyzeSession(session);
  const mlPrediction = await fetchMlPrediction(session);

  if (mlPrediction) {
    report.mlStatus = {
      ready: true,
      note: `ML scoring is active. Model Version: ${mlPrediction.modelVersion}. Trained on keystroke hold, flight, and paste timing signatures.`
    };
  }

  return res.json({
    report: {
      ...report,
      mlPrediction
    }
  });
};

export const deleteWritingSession: RequestHandler = async (req, res) => {
  const authedReq = req as AuthenticatedRequest;
  const sessionId = req.params.id;
  if (!ObjectId.isValid(sessionId)) {
    return res.status(400).json({ error: "Invalid session id." });
  }

  const { writingSessionsCollection } = getCollections();
  const result = await writingSessionsCollection.deleteOne({
    _id: new ObjectId(sessionId),
    userId: authedReq.user._id
  });

  if (!result.deletedCount) {
    return res.status(404).json({ error: "Session not found." });
  }

  return res.json({ status: "ok" });
};

export const trainMlModel: RequestHandler = async (req, res) => {
  try {
    const { writingSessionsCollection } = getCollections();
    const sessions = await writingSessionsCollection
      .find({ label: { $in: ["human", "ai"] } })
      .toArray();

    const trainingSessions = sessions.map((s) => ({
      label: s.label,
      content: s.content,
      wordCount: s.wordCount,
      timingSummary: s.timingSummary,
      pasteSummary: s.pasteSummary,
      sessionId: s._id.toHexString()
    }));

    const response = await fetch(`${ML_SERVICE_URL}/train`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ sessions: trainingSessions })
    });

    if (!response.ok) {
      const errorMsg = await response.text();
      return res.status(response.status).json({ error: `ML Service Error: ${errorMsg}` });
    }

    const data = await response.json();
    return res.json(data);
  } catch (error) {
    console.error("Training failed", error);
    return res.status(500).json({ error: error instanceof Error ? error.message : "Internal Server Error" });
  }
};

