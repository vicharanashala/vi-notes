import Note from "@/models/note.model";
import { UpdateNotesSchema, type UpdateNotesSchemaType } from "@/schemas/UpdateNotesSchema";
import { validateRequest } from "@/utils/validateRequest";
import { Router, type Request, type Response } from "express";
import { Types } from "mongoose";
import writingSessionsRouter from "./writingSessions.routes";

const notesRouter: Router = Router();

notesRouter.use("/:noteId/writing-sessions", writingSessionsRouter);

const ALLOWED_SORTS = ["updatedAt", "createdAt", "title", "wordCount"] as const;
type SortField = (typeof ALLOWED_SORTS)[number];

interface GetNotesQuery {
  search?: string;
  sort?: SortField;
  order?: "asc" | "desc";
  page?: string;
  limit?: string;
  favorites?: string;
}

notesRouter.get(
  "/",
  async (req: Request<unknown, unknown, unknown, GetNotesQuery>, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const {
        search = "",
        sort = "updatedAt",
        order = "desc",
        page = "1",
        limit = "15",
        favorites,
      } = req.query;

      const pageNum = Math.max(1, parseInt(page));
      const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
      const sortField: SortField = ALLOWED_SORTS.includes(sort) ? sort : "updatedAt";
      const sortOrder = order === "asc" ? 1 : -1;

      const filter: Record<string, unknown> = { userId };
      if (search.trim()) {
        filter.$or = [{ title: { $regex: search.trim(), $options: "i" } }];
      }
      if (favorites === "true") filter.favorite = true;

      const [notes, filteredTotal, totalNotes, totalFavorites] = await Promise.all([
        Note.find(filter)
          .sort({ [sortField]: sortOrder })
          .skip((pageNum - 1) * limitNum)
          .limit(limitNum)
          .lean(),
        Note.countDocuments(filter),
        Note.countDocuments({ userId }),
        Note.countDocuments({ userId, favorite: true }),
      ]);

      res.json({
        notes: notes.map((n) => ({
          id: n._id.toString(),
          title: n.title,
          wordCount: n.wordCount,
          favorite: n.favorite ?? false,
          updatedAt: n.updatedAt,
          createdAt: n.createdAt,
        })),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: filteredTotal,
          totalPages: Math.ceil(filteredTotal / limitNum),
        },
        totalNotes,
        totalFavorites,
      });
    } catch (error) {
      console.error("Error fetching notes:", error);
      res.status(500).json({ error: "Failed to fetch notes" });
    }
  },
);

// create a new blank note
notesRouter.post("/", async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const newNote = await Note.create({ userId });

    res.status(201).json({ noteId: newNote._id.toString() });
  } catch (error) {
    console.error("Error creating note:", error);
    res.status(500).json({ error: "Failed to create note" });
  }
});

notesRouter.get("/:noteId", async (req: Request<{ noteId: string }>, res: Response) => {
  try {
    const { noteId } = req.params;
    if (!Types.ObjectId.isValid(noteId)) return res.status(400).json({ error: "Invalid note ID" });

    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const note = await Note.findOne({ _id: noteId, userId }).lean();
    if (!note) return res.status(404).json({ error: "Note not found" });

    res.json({
      note: {
        id: note._id.toString(),
        title: note.title,
        content: note.content,
        wordCount: note.wordCount,
        tags: note.tags,
        favorite: note.favorite,
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
      },
    });
  } catch (error) {
    console.error("Error fetching note:", error);
    res.status(500).json({ error: "Failed to fetch note" });
  }
});

notesRouter.put(
  "/:noteId",
  validateRequest(UpdateNotesSchema),
  async (req: Request<{ noteId: string }, unknown, UpdateNotesSchemaType>, res: Response) => {
    try {
      const { noteId } = req.params;
      if (!Types.ObjectId.isValid(noteId))
        return res.status(400).json({ error: "Invalid note ID" });

      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { title, content, wordCount, tags } = req.body;

      const note = await Note.findOneAndUpdate(
        { _id: noteId, userId: userId },
        { title, content, wordCount, tags },
        { returnDocument: "after" },
      ).lean();

      if (!note) return res.status(404).json({ error: "Note not found" });

      res.json({
        message: "Note updated successfully",
        note: { updatedAt: note.updatedAt },
      });
    } catch (error) {
      console.error("Error updating note:", error);
      res.status(500).json({ error: "Failed to update note" });
    }
  },
);

notesRouter.patch("/:noteId/favorite", async (req: Request<{ noteId: string }>, res: Response) => {
  try {
    const { noteId } = req.params;
    if (!Types.ObjectId.isValid(noteId)) return res.status(400).json({ error: "Invalid note ID" });

    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const current = await Note.findOne({ _id: noteId, userId }).select("favorite").lean();
    if (!current) return res.status(404).json({ error: "Note not found" });

    const updated = await Note.findOneAndUpdate(
      { _id: noteId, userId },
      { favorite: !current.favorite },
      { returnDocument: "after" },
    ).lean();

    res.json({ favorite: updated!.favorite });
  } catch (error) {
    console.error("Error toggling favorite:", error);
    res.status(500).json({ error: "Failed to toggle favorite" });
  }
});

export default notesRouter;
