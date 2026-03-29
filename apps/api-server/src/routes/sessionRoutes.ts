import {Router} from 'express';
import {startSession, updateSessionData } from '../controllers/sessionController.js';
const router = Router();
router.post('/start', startSession);
router.post('/update', updateSessionData);
export default router;