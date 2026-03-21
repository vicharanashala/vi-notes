"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const User_1 = require("../models/User");
const jwt_1 = require("../utils/jwt");
/**
 * Service for handling email/password authentication
 */
class AuthService {
    /**
     * Register a new user
     */
    async register(name, email, password, role = 'student') {
        try {
            // Check if user already exists
            const existingUser = await User_1.User.findOne({ email: email.toLowerCase() });
            if (existingUser) {
                throw new Error('Email already registered');
            }
            // Hash password
            const hashedPassword = await bcryptjs_1.default.hash(password, 10);
            // Create user
            const user = await User_1.User.create({
                name,
                email: email.toLowerCase(),
                password: hashedPassword,
                role,
            });
            // Generate JWT token
            const token = (0, jwt_1.generateToken)(user._id.toString());
            return {
                success: true,
                user: {
                    _id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
                token,
            };
        }
        catch (error) {
            throw new Error(error.message || 'Registration failed');
        }
    }
    /**
     * Login with email and password
     */
    async login(email, password) {
        try {
            // Find user by email
            const user = await User_1.User.findOne({ email: email.toLowerCase() });
            if (!user) {
                throw new Error('Invalid email or password');
            }
            // Compare password
            const isPasswordValid = await bcryptjs_1.default.compare(password, user.password);
            if (!isPasswordValid) {
                throw new Error('Invalid email or password');
            }
            // Generate JWT token
            const token = (0, jwt_1.generateToken)(user._id.toString());
            return {
                success: true,
                user: {
                    _id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
                token,
            };
        }
        catch (error) {
            throw new Error(error.message || 'Login failed');
        }
    }
    /**
     * Get user by ID
     */
    async getUserById(userId) {
        return await User_1.User.findById(userId);
    }
    /**
     * Update user role
     */
    async updateUserRole(userId, role) {
        return await User_1.User.findByIdAndUpdate(userId, { role }, { new: true });
    }
}
exports.default = new AuthService();
//# sourceMappingURL=AuthService.js.map