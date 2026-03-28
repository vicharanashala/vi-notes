import { Response } from "express";
import Note from "../models/Note";
import { AuthRequest } from "../middleware/auth";

export const getNotes = async (req: AuthRequest, res: Response) => {
  try {
    const notes = await Note.find({ userId: req.userId });
    res.status(200).json(notes);
  } catch (error) {
    console.error("Get notes error:", error);
    res.status(500).json({ message: "Server error while fetching notes" });
  }
};

export const getNoteById = async (req: AuthRequest, res: Response) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    if (note.userId.toString() !== req.userId) {
      return res.status(403).json({ message: "Unauthorized access" });
    }

    res.status(200).json(note);
  } catch (error) {
    console.error("Get note error:", error);
    res.status(500).json({ message: "Server error while fetching note" });
  }
};

export const createNote = async (req: AuthRequest, res: Response) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res
        .status(400)
        .json({ message: "Please provide title and content" });
    }

    const note = new Note({
      title,
      content,
      userId: req.userId,
    });

    await note.save();
    res.status(201).json({
      message: "Note created successfully",
      note,
    });
  } catch (error) {
    console.error("Create note error:", error);
    res.status(500).json({ message: "Server error while creating note" });
  }
};

export const updateNote = async (req: AuthRequest, res: Response) => {
  try {
    const { title, content } = req.body;

    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    if (note.userId.toString() !== req.userId) {
      return res.status(403).json({ message: "Unauthorized access" });
    }

    note.title = title || note.title;
    note.content = content || note.content;

    await note.save();
    res.status(200).json({
      message: "Note updated successfully",
      note,
    });
  } catch (error) {
    console.error("Update note error:", error);
    res.status(500).json({ message: "Server error while updating note" });
  }
};

export const deleteNote = async (req: AuthRequest, res: Response) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    if (note.userId.toString() !== req.userId) {
      return res.status(403).json({ message: "Unauthorized access" });
    }

    await Note.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Note deleted successfully" });
  } catch (error) {
    console.error("Delete note error:", error);
    res.status(500).json({ message: "Server error while deleting note" });
  }
};
