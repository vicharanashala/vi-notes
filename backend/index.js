const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ✅ CORRECT MongoDB connection (no options)
mongoose.connect("mongodb://127.0.0.1:27017/vinotes")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

// ================= MODELS =================

const User = mongoose.model("User", {
  email: String,
  password: String,
});

const Session = mongoose.model("Session", {
  text: String,
  keystrokes: Array,
});

// ================= AUTH =================

// Register
app.post("/register", async (req, res) => {
  const { email, password } = req.body;

  const existing = await User.findOne({ email });

  if (existing) {
    return res.send("User already exists");
  }

  await new User({ email, password }).save();
  res.send("Registered successfully");
});

// Login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) return res.send("fail");

  if (user.password === password) {
    res.send("success");
  } else {
    res.send("fail");
  }
});

// ================= DETECTION =================

app.post("/save", async (req, res) => {
  const { text, keystrokes } = req.body;

  let suspicious = false;
  let reasons = [];
  let score = 0;

  // Rule 1: Paste detection
  if (text.length > 50 && keystrokes.length < text.length * 0.3) {
    suspicious = true;
    reasons.push("Text entered too quickly (possible paste)");
    score += 40;
  }

  // Rule 2: Fast input
  if (keystrokes.length > 2) {
    let totalTime = keystrokes[keystrokes.length - 1] - keystrokes[0];

    if (totalTime < 1000 && text.length > 50) {
      suspicious = true;
      reasons.push("Large text entered in very short time");
      score += 30;
    }
  }

  // Rule 3: No pauses
  if (keystrokes.length > 5) {
    let intervals = [];

    for (let i = 1; i < keystrokes.length; i++) {
      intervals.push(keystrokes[i] - keystrokes[i - 1]);
    }

    let maxGap = Math.max(...intervals);

    if (maxGap < 50) {
      suspicious = true;
      reasons.push("No natural pauses detected");
      score += 30;
    }
  }

  await new Session({ text, keystrokes }).save();

  res.json({
    suspicious,
    reasons,
    confidence: 100 - score,
  });
});

// ================= SERVER =================

app.listen(5000, () => {
  console.log("Server running on port 5000");
});