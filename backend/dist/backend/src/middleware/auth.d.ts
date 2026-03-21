import { Request, Response, NextFunction } from 'express';
/**
 * Extend Express Request type to include userId
 */
declare global {
    namespace Express {
        interface Request {
            userId?: string;
        }
    }
}
/**
 * Middleware to authenticate JWT token
 */
export declare const authenticateToken: (req: Request, res: Response, next: NextFunction) => void;
/**
 * Middleware to handle CORS
 */
export declare const corsMiddleware: (req: Request, res: Response, next: NextFunction) => void;
/**
 * Middleware for error handling
 */
export declare const errorHandler: (err: any, req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.d.ts.map