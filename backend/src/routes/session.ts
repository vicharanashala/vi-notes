import { Router } from 'express';
import { saveSession } from '../controllers/sessionController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/save', authMiddleware as any, saveSession as any);

export default router;
