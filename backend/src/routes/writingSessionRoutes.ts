import { Router } from "express";
import {
  createWritingSession,
  deleteWritingSession,
  generateSessionReport,
  getWritingSession,
  listWritingSessions,
  trainMlModel,
  updateWritingSession
} from "../controllers/writingSessionController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAuth);
router.post("/ml/train", trainMlModel);
router.get("/", listWritingSessions);
router.get("/:id", getWritingSession);
router.post("/", createWritingSession);
router.put("/:id", updateWritingSession);
router.post("/:id/report", generateSessionReport);
router.delete("/:id", deleteWritingSession);

export default router;
