import { Router } from 'express';
import AuthController from '../controllers/AuthController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

/**
 * Public routes
 */
router.post('/register', AuthController.register.bind(AuthController));
router.post('/login', AuthController.login.bind(AuthController));

/**
 * Protected routes
 */
router.get('/user', authenticateToken, AuthController.getUser.bind(AuthController));
router.put('/role', authenticateToken, AuthController.updateRole.bind(AuthController));

export default router;
