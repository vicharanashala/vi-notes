import mongoose from "mongoose";

const noteSchema = new mongoose.Schema({
  fileName: { type: String, required: true, unique: true },
  content: { type: String, required: true }
});

export const Note = mongoose.model("Note", noteSchema);