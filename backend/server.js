const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// TEMP: store in memory (we'll add MongoDB next)
let pasteEvents = [];

app.post("/paste-event", (req, res) => {
  const { timestamp, length } = req.body;

  const event = {
    timestamp,
    length,
  };

  pasteEvents.push(event);

  console.log("Received Paste Event:", event);

  res.json({ message: "Event stored" });
});

app.get("/paste-events", (req, res) => {
  res.json(pasteEvents);
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});