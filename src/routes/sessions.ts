import { Router } from "express";
import {
    createSession,
    getSession,
    listSessions,
} from "../controllers/sessionsController.ts";

const router = Router();

router.post("/", createSession);
router.get("/", listSessions);
router.get("/:id", getSession);

export default router;
