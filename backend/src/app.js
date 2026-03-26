import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth.routes.js";
import { sessionRouter } from "./routes/session.routes.js";
import { env } from "./config/env.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.clientOrigin,
    })
  );
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.status(200).json({
      name: "Vi-Notes API",
      version: "0.1.0",
      status: "running",
      frontend: env.clientOrigin,
      endpoints: {
        health: "/health",
        auth: "/api/auth",
        sessions: "/api/sessions",
      },
    });
  });

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/sessions", sessionRouter);

  app.use((_req, res) => {
    res.status(404).json({ message: "Route not found." });
  });

  return app;
}
