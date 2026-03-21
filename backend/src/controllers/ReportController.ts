import { Request, Response } from 'express';
import AnalysisService from '../services/AnalysisService';

/**
 * Controller for report and analysis endpoints
 */
class ReportController {
  /**
   * GET /reports/:sessionId - Get report for a session
   */
  async getSessionReport(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;

      const report = await AnalysisService.getReport(sessionId);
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
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * GET /reports - Get all reports for user
   */
  async getUserReports(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.userId;
      if (!userId) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const reports = await AnalysisService.getUserReports(userId);
      res.json(reports);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default new ReportController();
