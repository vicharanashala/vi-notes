import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true },
    confidenceScore: { type: Number, required: true },
    classification: {
      type: String,
      enum: ["likely-human", "mixed-or-assisted", "likely-ai-generated"],
      required: true
    },
    indicators: { type: [String], default: [] },
    suspiciousSegments: {
      type: [
        {
          reason: { type: String, required: true },
          excerpt: { type: String, required: true },
          confidenceImpact: { type: Number, required: true }
        }
      ],
      default: []
    },
    breakdown: {
      behavioralScore: { type: Number, required: true },
      textualScore: { type: Number, required: true },
      crossVerificationScore: { type: Number, required: true }
    }
  },
  {
    timestamps: true
  }
);

export const ReportModel = mongoose.model("Report", reportSchema);
