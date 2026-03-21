import { AuthResponse } from '../../../shared/types/index';
/**
 * Service for handling email/password authentication
 */
declare class AuthService {
    /**
     * Register a new user
     */
    register(name: string, email: string, password: string, role?: 'student' | 'teacher'): Promise<AuthResponse>;
    /**
     * Login with email and password
     */
    login(email: string, password: string): Promise<AuthResponse>;
    /**
     * Get user by ID
     */
    getUserById(userId: string): Promise<import("mongoose").Document<unknown, {}, import("../models/User").IUser> & import("../models/User").IUser & {
        _id: import("mongoose").Types.ObjectId;
    }>;
    /**
     * Update user role
     */
    updateUserRole(userId: string, role: 'student' | 'teacher'): Promise<import("mongoose").Document<unknown, {}, import("../models/User").IUser> & import("../models/User").IUser & {
        _id: import("mongoose").Types.ObjectId;
    }>;
}
declare const _default: AuthService;
export default _default;
//# sourceMappingURL=AuthService.d.ts.map