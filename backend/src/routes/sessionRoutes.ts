import { Router } from 'express';
import {
  createSession,
  updateSession,
  completeSession,
  getSessions,
  getSession,
  deleteSession,
} from '../controllers/sessionController';
import { protect } from '../middleware/authMiddleware';

const router = Router();
router.use(protect);

router.post('/', createSession);
router.get('/', getSessions);
router.get('/:id', getSession);
router.put('/:id', updateSession);
router.patch('/:id/complete', completeSession);
router.delete('/:id', deleteSession);

export default router;
