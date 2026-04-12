import { Router } from 'express';
import { triggerAnalysis, getReport, getPublicReport } from '../controllers/analysisController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.get('/public/:token', getPublicReport);
router.use(protect);
router.post('/sessions/:id/analyse', triggerAnalysis);
router.get('/sessions/:sessionId/report', getReport);

export default router;
