import mongoose, {
  type HydratedDocument,
  type InferSchemaType,
  type Model,
  Schema,
} from "mongoose";

const keystrokeTimingSchema = new Schema(
  {
    keyDownAtMs: { type: Number, required: true },
    keyUpAtMs: { type: Number, required: true },
    holdDurationMs: { type: Number, required: true },
    interKeyDelayMs: { type: Number, default: null },
  },
  { _id: false },
);

const pasteEventSchema = new Schema(
  {
    atMs: { type: Number, required: true },
    pastedLength: { type: Number, required: true },
  },
  { _id: false },
);

const writingSessionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    noteId: { type: Schema.Types.ObjectId, ref: "Note", required: true },
    status: {
      type: String,
      enum: ["active", "ended"],
      default: "active",
    },
    keystrokeTimings: { type: [keystrokeTimingSchema], default: [] },
    pasteEvents: { type: [pasteEventSchema], default: [] },
    totalKeyPresses: { type: Number, default: 0 },
    totalKeyReleases: { type: Number, default: 0 },
    totalPastedCharacters: { type: Number, default: 0 },
    totalPastes: { type: Number, default: 0 },

    lastPingAt: { type: Date, default: null },
    endedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

writingSessionSchema.index({ userId: 1, noteId: 1 });

export type IWritingSession = InferSchemaType<typeof writingSessionSchema>;
export type WritingSessionDocument = HydratedDocument<IWritingSession>;

const WritingSession =
  (mongoose.models.WritingSession as Model<IWritingSession>) ??
  mongoose.model<IWritingSession>("WritingSession", writingSessionSchema);

export default WritingSession;
