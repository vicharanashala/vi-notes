import mongoose from "mongoose";

const typingEventSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      enum: ["keyDown", "keyHold", "paste"],
      required: true,
    },
    keyType: {
      type: String,
      enum: ["printable", "special", null],
      default: null,
    },
    interKeyDelayMs: {
      type: Number,
      default: null,
      min: 0,
    },
    keyHoldMs: {
      type: Number,
      default: null,
      min: 0,
    },
    pastedLength: {
      type: Number,
      default: null,
      min: 0,
    },
    occurredAt: {
      type: Date,
      required: true,
    },
  },
  { _id: false }
);

const writingSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: "Untitled Session",
      trim: true,
    },
    content: {
      type: String,
      default: "",
    },
    startedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    endedAt: {
      type: Date,
      default: null,
    },
    typingEvents: {
      type: [typingEventSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const WritingSession = mongoose.model("WritingSession", writingSessionSchema);
