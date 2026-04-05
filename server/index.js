const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.post("/events/batch", (req, res) => {
  console.log("Received events:", req.body);
  res.json({ status: "ok" });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});