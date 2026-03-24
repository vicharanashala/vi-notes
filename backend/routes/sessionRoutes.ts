import { Router } from 'express';
import { saveSession } from '../controllers/sessionController';
import { requireAuth } from '../middlewares/authMiddleware';

const router = Router();

router.post('/save', requireAuth, saveSession);

export default router;
