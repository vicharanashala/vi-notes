"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const AuthService_1 = __importDefault(require("../services/AuthService"));
/**
 * Controller for authentication endpoints
 */
class AuthController {
    /**
     * POST /auth/register - Register a new user
     */
    async register(req, res) {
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
            const response = await AuthService_1.default.register(name, email, password, role || 'student');
            res.status(201).json(response);
        }
        catch (error) {
            res.status(400).json({ error: error.message || 'Registration failed' });
        }
    }
    /**
     * POST /auth/login - Login with email and password
     */
    async login(req, res) {
        try {
            const { email, password } = req.body;
            console.log('Login request received:', { email, password: '***' }); // DEBUG
            // Validate input
            if (!email || !password) {
                console.log('Missing email or password'); // DEBUG
                res.status(400).json({ error: 'Email and password required' });
                return;
            }
            const response = await AuthService_1.default.login(email, password);
            console.log('Login successful for:', email); // DEBUG
            res.json(response);
        }
        catch (error) {
            console.error('Login error:', error.message); // DEBUG
            res.status(401).json({ error: error.message || 'Login failed' });
        }
    }
    /**
     * GET /auth/user - Get current user info
     */
    async getUser(req, res) {
        try {
            const userId = req.userId;
            if (!userId) {
                res.status(401).json({ error: 'Not authenticated' });
                return;
            }
            const user = await AuthService_1.default.getUserById(userId);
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
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    /**
     * PUT /auth/role - Update user role
     */
    async updateRole(req, res) {
        try {
            const userId = req.userId;
            const { role } = req.body;
            if (!userId || !role) {
                res.status(400).json({ error: 'User ID and role required' });
                return;
            }
            const user = await AuthService_1.default.updateUserRole(userId, role);
            res.json({
                _id: user?._id,
                name: user?.name,
                email: user?.email,
                role: user?.role,
            });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
exports.default = new AuthController();
//# sourceMappingURL=AuthController.js.map