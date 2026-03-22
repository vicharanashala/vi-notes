import express from "express";
import { Note } from "../models/Note";

const router = express.Router();

router.post("/save", async (req, res) => {
  const { fileName, content } = req.body;

  try {
    let note = await Note.findOne({ fileName });

    if (note) {
      note.content = content;
    } else {
      note = new Note({ fileName, content });
    }

    await note.save();
    res.json(note);
  } catch (err) {
    res.status(500).json(err);
  }
});

router.get("/:fileName", async (req, res) => {
  try {
    const note = await Note.findOne({ fileName: req.params.fileName });
    res.json(note);
  } catch (err) {
    res.status(500).json(err);
  }
});

export default router;