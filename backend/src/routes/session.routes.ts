import { Router } from "express";
import { deleteAllSessions, deleteSession, getSessions, saveSession } from "../controllers/session.controller";
import { requireAuth } from "../middleware/auth";

const sessionRouter = Router();

sessionRouter.post("/", requireAuth, saveSession);
sessionRouter.get("/", requireAuth, getSessions);
sessionRouter.delete("/:id", requireAuth, deleteSession);
sessionRouter.delete("/", requireAuth, deleteAllSessions);

export default sessionRouter;
