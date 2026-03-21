import { Router } from 'express';
import ReportController from '../controllers/ReportController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

/**
 * All report routes require authentication
 */
router.use(authenticateToken);

router.get('/', ReportController.getUserReports.bind(ReportController));
router.get('/:sessionId', ReportController.getSessionReport.bind(ReportController));

export default router;
