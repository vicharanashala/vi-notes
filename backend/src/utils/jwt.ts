import jwt from 'jsonwebtoken';
import config from '../config';

/**
 * Generate JWT token for authenticated users
 */
export const generateToken = (userId: string): string => {
  return (jwt.sign as any)(
    { userId },
    config.JWT_SECRET as string,
    {
      expiresIn: config.JWT_EXPIRATION,
    }
  );
};

/**
 * Verify JWT token and extract user ID
 */
export const verifyToken = (token: string): { userId: string } | null => {
  try {
    const decoded = jwt.verify(token, config.JWT_SECRET as string) as {
      userId: string;
    };
    return decoded;
  } catch (error) {
    return null;
  }
};

/**
 * Extract user ID from JWT token (without verification)
 */
export const extractUserIdFromToken = (token: string): string | null => {
  try {
    const decoded = jwt.decode(token) as { userId: string } | null;
    return decoded?.userId || null;
  } catch (error) {
    return null;
  }
};
