import { Router } from 'express';
import SessionController from '../controllers/SessionController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

/**
 * All session routes require authentication
 */
router.use(authenticateToken);

router.post('/start', SessionController.startSession.bind(SessionController));
router.post('/keystroke', SessionController.submitKeystroke.bind(SessionController));
router.post('/end', SessionController.endSession.bind(SessionController));
router.get('/', SessionController.getUserSessions.bind(SessionController));
router.delete('/:id', SessionController.deleteSession.bind(SessionController));
router.get('/:id', SessionController.getSession.bind(SessionController));

export default router;
