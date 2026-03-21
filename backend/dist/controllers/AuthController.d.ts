import { Request, Response } from 'express';
/**
 * Controller for authentication endpoints
 */
declare class AuthController {
    /**
     * POST /auth/register - Register a new user
     */
    register(req: Request, res: Response): Promise<void>;
    /**
     * POST /auth/login - Login with email and password
     */
    login(req: Request, res: Response): Promise<void>;
    /**
     * GET /auth/user - Get current user info
     */
    getUser(req: Request, res: Response): Promise<void>;
    /**
     * PUT /auth/role - Update user role
     */
    updateRole(req: Request, res: Response): Promise<void>;
}
declare const _default: AuthController;
export default _default;
//# sourceMappingURL=AuthController.d.ts.map