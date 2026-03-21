import { Request, Response } from 'express';
/**
 * Controller for report and analysis endpoints
 */
declare class ReportController {
    /**
     * GET /reports/:sessionId - Get report for a session
     */
    getSessionReport(req: Request, res: Response): Promise<void>;
    /**
     * GET /reports - Get all reports for user
     */
    getUserReports(req: Request, res: Response): Promise<void>;
}
declare const _default: ReportController;
export default _default;
//# sourceMappingURL=ReportController.d.ts.map