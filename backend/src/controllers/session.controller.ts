import { Request, Response } from "express";
import { WritingSession } from "../models/WritingSession";
import { analyzeWriting, calculateSummary } from "../services/analysis.service";

interface SaveSessionBody {
  text: string;
  keystrokes: Array<{
    downTs: number;
    upTs: number;
    holdMs: number;
    interKeyDelayMs: number | null;
  }>;
  pasteEvents: Array<{
    timestamp: number;
    length: number;
  }>;
}

export async function saveSession(req: Request, res: Response): Promise<void> {
  if (!req.userId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const { text, keystrokes, pasteEvents } = req.body as SaveSessionBody;

  if (!text || typeof text !== "string") {
    res.status(400).json({ message: "Text is required" });
    return;
  }

  const sanitizedKeystrokes = Array.isArray(keystrokes)
    ? keystrokes.filter(
        (entry) =>
          Number.isFinite(entry.downTs) &&
          Number.isFinite(entry.upTs) &&
          Number.isFinite(entry.holdMs) &&
          (entry.interKeyDelayMs === null || Number.isFinite(entry.interKeyDelayMs))
      )
    : [];

  const sanitizedPasteEvents = Array.isArray(pasteEvents)
    ? pasteEvents.filter((event) => Number.isFinite(event.timestamp) && Number.isFinite(event.length))
    : [];

  const summary = calculateSummary(sanitizedKeystrokes, text);
  const analysis = analyzeWriting(text, sanitizedKeystrokes, sanitizedPasteEvents);

  const created = await WritingSession.create({
    userId: req.userId,
    text,
    keystrokes: sanitizedKeystrokes,
    pasteEvents: sanitizedPasteEvents,
    summary,
    analysis
  });

  res.status(201).json(created);
}

export async function getSessions(req: Request, res: Response): Promise<void> {
  if (!req.userId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const sessions = await WritingSession.find({ userId: req.userId })
    .sort({ createdAt: -1 })
    .select("text summary analysis pasteEvents createdAt")
    .limit(30)
    .lean();

  res.status(200).json(sessions);
}

export async function deleteSession(req: Request, res: Response): Promise<void> {
  if (!req.userId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const { id } = req.params;

  const session = await WritingSession.findById(id);
  if (!session) {
    res.status(404).json({ message: "Session not found" });
    return;
  }

  if (session.userId.toString() !== req.userId) {
    res.status(403).json({ message: "You can only delete your own sessions" });
    return;
  }

  await WritingSession.findByIdAndDelete(id);
  res.status(200).json({ message: "Session deleted successfully" });
}

export async function deleteAllSessions(req: Request, res: Response): Promise<void> {
  if (!req.userId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const result = await WritingSession.deleteMany({ userId: req.userId });
  res.status(200).json({
    message: "All sessions deleted successfully",
    deletedCount: result.deletedCount
  });
}
