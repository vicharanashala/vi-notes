import fs from "node:fs";
import path from "node:path";
import { ObjectId } from "mongodb";

async function run() {
  const file = path.resolve("exports/sessions.jsonl");
  if (!fs.existsSync(file)) {
    console.error("No exports/sessions.jsonl found. Run the export script first (npm run export:sessions -- --limit 1).");
    process.exit(1);
  }

  const contents = fs.readFileSync(file, "utf8").trim();
  if (!contents) {
    console.error("Export file is empty");
    process.exit(1);
  }

  const line = contents.split(/\r?\n/)[0];
  const doc = JSON.parse(line);

  // Lazy import analyzer
  const { analyzeSession } = await import("../analysis/heuristics.js");

  // Reconstruct a session-like object with _id as ObjectId
  const session = {
    _id: new ObjectId(doc.id),
    content: doc.content,
    wordCount: doc.wordCount,
    timingSummary: doc.timingSummary,
    pasteSummary: doc.pasteSummary,
    revisionCount: doc.revisionCount,
    saveHistory: doc.saveHistory,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  };

  const report = analyzeSession(session as any);
  console.log(JSON.stringify(report, null, 2));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
