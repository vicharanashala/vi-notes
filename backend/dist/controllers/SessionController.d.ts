import { Request, Response } from 'express';
/**
 * Controller for session endpoints
 */
declare class SessionController {
    /**
     * POST /session/start - Start a new typing session
     */
    startSession(req: Request, res: Response): Promise<void>;
    /**
     * POST /session/keystroke - Submit keystroke data
     */
    submitKeystroke(req: Request, res: Response): Promise<void>;
    /**
     * POST /session/end - End typing session
     */
    endSession(req: Request, res: Response): Promise<void>;
    /**
     * GET /session/:id - Get session data
     */
    getSession(req: Request, res: Response): Promise<void>;
    /**
     * GET /session - Get all sessions for user
     */
    getUserSessions(req: Request, res: Response): Promise<void>;
}
declare const _default: SessionController;
export default _default;
//# sourceMappingURL=SessionController.d.ts.map