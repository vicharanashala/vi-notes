import Note from "@/models/note.model";
import WritingSession, { type IWritingSession } from "@/models/writingSession.model";
import {
  WritingSessionUpsertSchema,
  type WritingSessionUpsertSchemaType,
} from "@/schemas/WritingSessionSchema";
import { validateRequest } from "@/utils/validateRequest";
import { Router, type Request, type Response } from "express";
import { Types } from "mongoose";

type WritingSessionLean = IWritingSession & {
  _id: Types.ObjectId;
};

const writingSessionsRouter: Router = Router({ mergeParams: true });

function mapSession(session: WritingSessionLean) {
  return {
    id: session._id.toString(),
    userId: session.userId.toString(),
    noteId: session.noteId.toString(),

    status: session.status,

    keystrokeTimings: session.keystrokeTimings,
    pasteEvents: session.pasteEvents,
    totalKeyPresses: session.totalKeyPresses,
    totalKeyReleases: session.totalKeyReleases,
    totalPastedCharacters: session.totalPastedCharacters,
    totalPastes: session.totalPastes,

    lastPingAt: session.lastPingAt,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
    endedAt: session.endedAt,
  };
}

async function assertAccessibleNote(noteId: string, userId: string) {
  return Note.exists({ _id: noteId, userId });
}

// Create a new writing session for a note
writingSessionsRouter.post("/", async (req: Request<{ noteId: string }>, res: Response) => {
  try {
    const { noteId } = req.params;
    if (!Types.ObjectId.isValid(noteId)) return res.status(400).json({ error: "Invalid note ID" });

    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const noteExists = await assertAccessibleNote(noteId, userId);
    if (!noteExists) return res.status(404).json({ error: "Note not found" });

    const session = await WritingSession.create({
      userId,
      noteId,
    }).then((doc) => doc.toObject());

    res.status(201).json({ session: mapSession(session) });
  } catch (error) {
    console.error("Error creating writing session:", error);
    res.status(500).json({ error: "Failed to create writing session" });
  }
});

// Update or end a writing session by ID
type WritingSessionUpdateRequest = Request<
  { noteId: string; sessionId: string },
  unknown,
  WritingSessionUpsertSchemaType
>;

writingSessionsRouter.patch(
  "/:sessionId",
  validateRequest(WritingSessionUpsertSchema),
  async (req: WritingSessionUpdateRequest, res: Response) => {
    try {
      const { noteId, sessionId } = req.params;
      if (!Types.ObjectId.isValid(noteId))
        return res.status(400).json({ error: "Invalid note ID" });
      if (!Types.ObjectId.isValid(sessionId))
        return res.status(400).json({ error: "Invalid session ID" });

      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const noteExists = await assertAccessibleNote(noteId, userId);
      if (!noteExists) return res.status(404).json({ error: "Note not found" });

      const payload = req.body;

      const session = await WritingSession.findOneAndUpdate(
        { userId, noteId, _id: sessionId },
        {
          $set: {
            status: payload.status,

            keystrokeTimings: payload.keystrokeTimings,
            pasteEvents: payload.pasteEvents,
            totalKeyPresses: payload.totalKeyPresses,
            totalKeyReleases: payload.totalKeyReleases,
            totalPastedCharacters: payload.totalPastedCharacters,
            totalPastes: payload.totalPastes,

            endedAt: payload.status === "ended" ? Date.now() : null,
          },
        },
        { returnDocument: "after" },
      ).lean();

      if (!session) throw new Error("Failed to update writing session");

      res.json({ session: mapSession(session) });
    } catch (error) {
      console.error("Error updating writing session:", error);
      res.status(500).json({ error: "Failed to update writing session" });
    }
  },
);

// heartbeat
writingSessionsRouter.post(
  "/:sessionId/ping",
  async (req: Request<{ noteId: string; sessionId: string }>, res: Response) => {
    try {
      const { noteId, sessionId } = req.params;
      if (!Types.ObjectId.isValid(noteId))
        return res.status(400).json({ error: "Invalid note ID" });
      if (!Types.ObjectId.isValid(sessionId))
        return res.status(400).json({ error: "Invalid session ID" });

      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const updated = await WritingSession.findOneAndUpdate(
        { _id: sessionId, noteId, userId, status: "active" },
        { $set: { lastPingAt: new Date() } },
        { returnDocument: "after" },
      ).lean();

      if (!updated) return res.status(404).json({ error: "Session not found or already ended" });

      res.json({ ok: true });
    } catch (error) {
      console.error("Error pinging writing session:", error);
      res.status(500).json({ error: "Failed to ping writing session" });
    }
  },
);

export default writingSessionsRouter;
