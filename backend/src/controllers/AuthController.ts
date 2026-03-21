import { Request, Response } from 'express';
import AuthService from '../services/AuthService';

/**
 * Controller for authentication endpoints
 */
class AuthController {
  /**
   * POST /auth/register - Register a new user
   */
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { name, email, password, role } = req.body;

      // Validate input
      if (!name || !email || !password) {
        res.status(400).json({ error: 'Name, email, and password required' });
        return;
      }

      if (password.length < 6) {
        res.status(400).json({ error: 'Password must be at least 6 characters' });
        return;
      }

      const response = await AuthService.register(name, email, password, role || 'student');
      res.status(201).json(response);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Registration failed' });
    }
  }

  /**
   * POST /auth/login - Login with email and password
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      
      console.log('Login request received:', { email, password: '***' }); // DEBUG

      // Validate input
      if (!email || !password) {
        console.log('Missing email or password'); // DEBUG
        res.status(400).json({ error: 'Email and password required' });
        return;
      }

      const response = await AuthService.login(email, password);
      console.log('Login successful for:', email); // DEBUG
      res.json(response);
    } catch (error: any) {
      console.error('Login error:', error.message); // DEBUG
      res.status(401).json({ error: error.message || 'Login failed' });
    }
  }

  /**
   * GET /auth/user - Get current user info
   */
  async getUser(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.userId;
      if (!userId) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const user = await AuthService.getUserById(userId);
      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * PUT /auth/role - Update user role
   */
  async updateRole(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.userId;
      const { role } = req.body;

      if (!userId || !role) {
        res.status(400).json({ error: 'User ID and role required' });
        return;
      }

      const user = await AuthService.updateUserRole(userId, role);
      res.json({
        _id: user?._id,
        name: user?.name,
        email: user?.email,
        role: user?.role,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default new AuthController();
