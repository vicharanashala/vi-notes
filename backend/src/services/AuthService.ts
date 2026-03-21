import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { generateToken } from '../utils/jwt';
import { AuthResponse } from '../../../shared/types/index';

/**
 * Service for handling email/password authentication
 */
class AuthService {
  /**
   * Register a new user
   */
  async register(
    name: string,
    email: string,
    password: string,
    role: 'student' | 'teacher' = 'student'
  ): Promise<AuthResponse> {
    try {
      // Check if user already exists
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        throw new Error('Email already registered');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const user = await User.create({
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role,
      });

      // Generate JWT token
      const token = generateToken(user._id.toString());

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
    } catch (error: any) {
      throw new Error(error.message || 'Registration failed');
    }
  }

  /**
   * Login with email and password
   */
  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      // Find user by email
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        throw new Error('Invalid email or password');
      }

      // Compare password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new Error('Invalid email or password');
      }

      // Generate JWT token
      const token = generateToken(user._id.toString());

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
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string) {
    return await User.findById(userId);
  }

  /**
   * Update user role
   */
  async updateUserRole(userId: string, role: 'student' | 'teacher') {
    return await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true }
    );
  }
}

export default new AuthService();
