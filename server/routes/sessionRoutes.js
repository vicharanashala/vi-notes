const router = require("express").Router();
const Session = require("../models/Session");

// Save session
router.post("/save", async (req, res) => {
  try {
    const { userId, title, content, pasteCount, pauseCount } = req.body;

    const session = await Session.create({
      userId,
      title,
      content,
      pasteCount,
      pauseCount
    });

    res.json(session);
  } catch (err) {
    res.status(500).json("Error saving session");
  }
});
// GET all sessions of user
router.get("/:userId", async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.params.userId })
      .sort({ createdAt: -1 });

    res.json(sessions);
  } catch (err) {
    res.status(500).json("Error fetching sessions");
  }
});
// Update session
router.put("/update/:id", async (req, res) => {
  const { title, content, pasteCount, pauseCount } = req.body;

  const updated = await Session.findByIdAndUpdate(
    req.params.id,
    { title, content, pasteCount, pauseCount },
    { new: true }
  );

  res.json(updated);
});
router.post("/save", async (req, res) => {
  const { userId, title, content, pasteCount, pauseCount } = req.body;

  const session = await Session.create({
    userId,
    title,   // ✅ MUST be here
    content,
    pasteCount,
    pauseCount
  });

  res.json(session);
});
module.exports = router;