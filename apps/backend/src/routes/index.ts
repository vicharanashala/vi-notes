import type { Express } from "express";
import { requireAuth } from "@/middleware/requireAuth.middleware";
import notesRouter from "./notes.routes";

export default function registerRoutes(app: Express) {
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime(), timestamp: Date.now() });
  });

  // Notes routes
  app.use("/api/notes", requireAuth, notesRouter);

  // 404 — must be after all routes
  app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
  });
}
