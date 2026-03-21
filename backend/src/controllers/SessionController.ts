import { Request, Response } from 'express';
import SessionService from '../services/SessionService';
import AnalysisService from '../services/AnalysisService';

/**
 * Controller for session endpoints
 */
class SessionController {
  /**
   * POST /session/start - Start a new typing session
   */
  async startSession(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.userId;
      if (!userId) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const sessionData = await SessionService.createSession(userId);
      res.json(sessionData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * POST /session/keystroke - Submit keystroke data
   */
  async submitKeystroke(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId, keystrokes, currentContent, pasteEvent } = req.body;

      if (!sessionId || !keystrokes) {
        res.status(400).json({ error: 'Session ID and keystrokes required' });
        return;
      }

      const sessionData = await SessionService.addKeystrokes({
        sessionId,
        keystrokes,
        currentContent,
        pasteEvent,
      });

      res.json(sessionData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * POST /session/end - End typing session
   */
  async endSession(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId, finalContent } = req.body;

      if (!sessionId) {
        res.status(400).json({ error: 'Session ID required' });
        return;
      }

      const sessionData = await SessionService.endSession(
        sessionId,
        finalContent || ''
      );

      // Trigger analysis
      const report = await AnalysisService.analyzeSession(sessionId);

      res.json({
        ...sessionData,
        analysisResult: report,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * GET /session/:id - Get session data
   */
  async getSession(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const sessionData = await SessionService.getSession(id);
      if (!sessionData) {
        res.status(404).json({ error: 'Session not found' });
        return;
      }

      // Verify ownership
      if (sessionData.userId !== req.userId) {
        res.status(403).json({ error: 'Not authorized' });
        return;
      }

      res.json(sessionData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * GET /session - Get all sessions for user
   */
  async getUserSessions(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.userId;
      if (!userId) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const sessions = await SessionService.getUserSessions(userId);
      res.json(sessions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * DELETE /session/:id - Delete a user session
   */
  async deleteSession(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.userId;
      const { id } = req.params;

      if (!userId) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      await SessionService.deleteSession(userId, id);
      res.json({ message: 'Session deleted successfully' });
    } catch (error: any) {
      if (error.message === 'Session not found') {
        res.status(404).json({ error: error.message });
        return;
      }

      if (error.message === 'Not authorized') {
        res.status(403).json({ error: error.message });
        return;
      }

      res.status(500).json({ error: error.message });
    }
  }
}

export default new SessionController();
