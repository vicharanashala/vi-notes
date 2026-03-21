/**
 * Generate JWT token for authenticated users
 */
export declare const generateToken: (userId: string) => string;
/**
 * Verify JWT token and extract user ID
 */
export declare const verifyToken: (token: string) => {
    userId: string;
} | null;
/**
 * Extract user ID from JWT token (without verification)
 */
export declare const extractUserIdFromToken: (token: string) => string | null;
//# sourceMappingURL=jwt.d.ts.map