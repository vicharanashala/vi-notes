import type { Express } from "express";

export default function registerRoutes(app: Express) {
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // 404 — must be after all routes
  app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
  });
}