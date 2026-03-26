import { Router } from "express";
import {
  createSession,
  getMySessions,
  getSessionById,
  updateSession,
} from "../controllers/session.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

export const sessionRouter = Router();

sessionRouter.use(requireAuth);
sessionRouter.post("/", createSession);
sessionRouter.get("/", getMySessions);
sessionRouter.get("/:id", getSessionById);
sessionRouter.patch("/:id", updateSession);
