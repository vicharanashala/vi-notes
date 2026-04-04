const express = require("express");
const router = express.Router();
const Note = require("../models/document");
const { protect } = require("../middleware/auth");

// All routes below require login
router.use(protect);

// CREATE a new note
// POST /api/notes
router.post("/", async (req, res) => {
  try {
    const note = await Note.create({
      user: req.user._id,
      title: req.body.title || "Untitled",
      content: req.body.content || "",
    });
    res.status(201).json({ success: true, note });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET all notes for logged-in user
// GET /api/notes
router.get("/", async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user._id })
      .sort({ updatedAt: -1 });
    res.status(200).json({ success: true, notes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET single note
// GET /api/notes/:id
router.get("/:id", async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }
    res.status(200).json({ success: true, note });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// UPDATE a note
// PUT /api/notes/:id
router.put("/:id", async (req, res) => {
  try {
    const { title, content } = req.body;
    const wordCount = content.trim() === "" ? 0 : content.trim().split(/\s+/).length;

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { title, content, wordCount },
      { new: true }
    );
    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }
    res.status(200).json({ success: true, note });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE a note
// DELETE /api/notes/:id
router.delete("/:id", async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }
    res.status(200).json({ success: true, message: "Note deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;