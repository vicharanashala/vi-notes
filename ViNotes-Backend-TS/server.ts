import express, { Request, Response } from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// THE JEDI FLEX: We strictly define what the frontend is allowed to send us.
interface TypingPayload {
  eventType: string;
  content: string;
  timestamp: string;
}

// We inject our Interface into the Express Request type
app.post('/api/verify-typing', (req: Request<{}, {}, TypingPayload>, res: Response) => {
  const { eventType, content, timestamp } = req.body;

  if (eventType === 'paste') {
    if (content.length > 50) {
      console.log(`\n🚨 ANOMALY: ${content.length} characters pasted at ${timestamp}`);
      res.json({ isHuman: false, confidenceScore: 10, reason: "Massive text chunk pasted." });
      return;
    } else {
      console.log(`\n⚠️ Minor paste detected (${content.length} chars).`);
      res.json({ isHuman: true, confidenceScore: 60, reason: "Small text paste." });
      return;
    }
  }

  res.json({ message: "Typing looks normal." });
});

app.listen(3000, () => console.log("🛡️ TypeScript Backend Server running on port 3000"));