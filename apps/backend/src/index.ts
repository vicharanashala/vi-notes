import express from "express";

// Middleware
import { errorMiddleware } from "./middleware/error.middleware";
import { corsMiddleware } from "./middleware/cors.middleware";
import { rateLimitMiddleware } from "./middleware/rateLimit.middleware";

import registerRoutes from "./routes/index";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./auth";
import { ENV } from "./env";
import { getLocalIP } from "./lib/getLocalIP";
import { authMiddleware } from "./middleware/auth.middleware";
import connectToDatabase from "./lib/mongoose";
import {
  startStaleWritingSessionSweep,
  stopStaleWritingSessionSweep,
} from "./services/writingSession.staleSweep";

async function bootstrap() {
  const app = express();

  try {
    await connectToDatabase();
    startStaleWritingSessionSweep();
  } catch (err) {
    console.error("❌ Failed to connect DB:", err);
    process.exit(1);
  }

  // CORS
  app.use(corsMiddleware);

  // Auth (must be before body parsing and other middlewares)
  app.all("/api/auth/*splat", toNodeHandler(auth));

  // Body parsing
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Middleware
  app.use((req, res, next) => {
    if (req.path.startsWith("/api/auth")) return next();
    return rateLimitMiddleware(req, res, next);
  });

  // Attach user and session to req
  app.use(authMiddleware);

  // Routes
  registerRoutes(app);

  // Error handler must be last
  app.use(errorMiddleware);

  // Start server
  const server = app.listen(ENV.PORT, ENV.HOST, () => {
    console.info(`\n🤖 Server running on:`);

    console.info(`➜  Local:   http://localhost:${ENV.PORT}`);

    if (ENV.HOST === "0.0.0.0") {
      console.info(`➜  Network: http://${getLocalIP()}:${ENV.PORT}`);
    } else {
      console.info(`➜  Host:    http://${ENV.HOST}:${ENV.PORT}`);
    }
  });

  // Graceful shutdown
  const shutdown = (signal: string) => {
    console.info(`Received ${signal}, shutting down...`);

    stopStaleWritingSessionSweep();

    server.close(() => {
      console.info("Server closed");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
}

void bootstrap();
