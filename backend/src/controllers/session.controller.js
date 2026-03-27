import mongoose from "mongoose";
import { WritingSession } from "../models/WritingSession.js";

function isValidEventType(type) {
  return type === "keyDown" || type === "keyHold" || type === "paste";
}

function isValidKeyType(type) {
  return type === "printable" || type === "special" || type == null;
}

function sanitizeEvents(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  return events
    .filter((event) => event && isValidEventType(event.eventType))
    .map((event) => {
      const safeInterDelay =
        typeof event.interKeyDelayMs === "number" && event.interKeyDelayMs >= 0
          ? Math.round(event.interKeyDelayMs)
          : null;

      const safeHold =
        typeof event.keyHoldMs === "number" && event.keyHoldMs >= 0 ? Math.round(event.keyHoldMs) : null;

      const safePasteLength =
        typeof event.pastedLength === "number" && event.pastedLength >= 0
          ? Math.round(event.pastedLength)
          : null;

      const occurredAt = new Date(event.occurredAt ?? Date.now());

      return {
        eventType: event.eventType,
        keyType: isValidKeyType(event.keyType) ? event.keyType : null,
        interKeyDelayMs: safeInterDelay,
        keyHoldMs: safeHold,
        pastedLength: safePasteLength,
        occurredAt,
      };
    });
}

function mapSessionSummary(session) {
  return {
    id: session._id,
    title: session.title,
    startedAt: session.startedAt,
    endedAt: session.endedAt,
    updatedAt: session.updatedAt,
    contentLength: session.content.length,
    typingEventCount: session.typingEvents.length,
  };
}

export async function createSession(req, res) {
  try {
    const { title, content } = req.body;

    const session = await WritingSession.create({
      userId: req.user.id,
      title: typeof title === "string" && title.trim() ? title.trim() : "Untitled Session",
      content: typeof content === "string" ? content : "",
      startedAt: new Date(),
    });

    return res.status(201).json({
      message: "Writing session created.",
      session: mapSessionSummary(session),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create session.", error: error.message });
  }
}

export async function updateSession(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid session id." });
    }

    const { content, title, events, endSession } = req.body;

    const session = await WritingSession.findOne({ _id: id, userId: req.user.id });
    if (!session) {
      return res.status(404).json({ message: "Session not found." });
    }

    if (typeof content === "string") {
      session.content = content;
    }

    if (typeof title === "string" && title.trim()) {
      session.title = title.trim();
    }

    const safeEvents = sanitizeEvents(events);
    if (safeEvents.length > 0) {
      session.typingEvents.push(...safeEvents);
    }

    if (endSession === true && !session.endedAt) {
      session.endedAt = new Date();
    }

    await session.save();

    return res.status(200).json({
      message: "Writing session updated.",
      session: mapSessionSummary(session),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update session.", error: error.message });
  }
}

export async function getMySessions(req, res) {
  try {
    const sessions = await WritingSession.find({ userId: req.user.id }).sort({ updatedAt: -1 }).limit(50);

    return res.status(200).json({
      sessions: sessions.map(mapSessionSummary),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch sessions.", error: error.message });
  }
}

export async function getSessionById(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid session id." });
    }

    const session = await WritingSession.findOne({ _id: id, userId: req.user.id });
    if (!session) {
      return res.status(404).json({ message: "Session not found." });
    }

    return res.status(200).json({
      session: {
        id: session._id,
        title: session.title,
        content: session.content,
        startedAt: session.startedAt,
        endedAt: session.endedAt,
        createdAt: session.createdAt,
        updatedAt: session.updatedAt,
        typingEventCount: session.typingEvents.length,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch session.", error: error.message });
  }
}
