import mongoose from "mongoose";
import type { CharacterClass, WritingEventType } from "@vi-notes/shared";

const writingEventSchema = new mongoose.Schema(
  {
    timestamp: { type: Number, required: true },
    eventType: {
      type: String,
      enum: ["keydown", "delete", "paste", "cursor-move", "focus", "blur"] satisfies WritingEventType[],
      required: true
    },
    charClass: {
      type: String,
      enum: ["letter", "digit", "whitespace", "punctuation", "other"] satisfies CharacterClass[]
    },
    deltaChars: Number,
    cursorPosition: Number,
    pastedChars: Number
  },
  { _id: false }
);

const sessionSchema = new mongoose.Schema(
  {
    userId: String,
    title: String,
    status: { type: String, enum: ["active", "finalized"], default: "active", required: true },
    events: { type: [writingEventSchema], default: [] },
    finalText: String,
    finalizedAt: Date
  },
  {
    timestamps: true
  }
);

export const SessionModel = mongoose.model("Session", sessionSchema);
