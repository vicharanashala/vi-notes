"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const AnalysisService_1 = __importDefault(require("../services/AnalysisService"));
/**
 * Controller for report and analysis endpoints
 */
class ReportController {
    /**
     * GET /reports/:sessionId - Get report for a session
     */
    async getSessionReport(req, res) {
        try {
            const { sessionId } = req.params;
            const report = await AnalysisService_1.default.getReport(sessionId);
            if (!report) {
                res.status(404).json({ error: 'Report not found' });
                return;
            }
            // Verify ownership
            if (report.userId !== req.userId) {
                res.status(403).json({ error: 'Not authorized' });
                return;
            }
            res.json(report);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    /**
     * GET /reports - Get all reports for user
     */
    async getUserReports(req, res) {
        try {
            const userId = req.userId;
            if (!userId) {
                res.status(401).json({ error: 'Not authenticated' });
                return;
            }
            const reports = await AnalysisService_1.default.getUserReports(userId);
            res.json(reports);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
exports.default = new ReportController();
//# sourceMappingURL=ReportController.js.map