import "dotenv/config";
import express from "express";
import sessionsRouter from "./routes/sessions.ts";

const app = express();
app.use(express.json({ limit: "2mb" }));

app.get("/health", (req, res) => {
    res.json({ ok: true });
});

app.use("/sessions", sessionsRouter);

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Vi-Notes API listening on ${port}`);
});
