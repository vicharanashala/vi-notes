const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Report = require("./model");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/vinotes")
.then(() => console.log("MongoDB Connected "))
.catch(err => console.log(err));

app.post("/save", async (req, res) => {
  const { speed, pauses, pasted } = req.body;

  let message = pasted
    ? "Suspicious (Possible Copy/Paste)"
    : "Likely Human Written";

  const report = new Report({ speed, pauses, pasted });

  await report.save();

  res.json({ message });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});