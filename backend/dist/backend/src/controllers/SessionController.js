"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const SessionService_1 = __importDefault(require("../services/SessionService"));
const AnalysisService_1 = __importDefault(require("../services/AnalysisService"));
/**
 * Controller for session endpoints
 */
class SessionController {
    /**
     * POST /session/start - Start a new typing session
     */
    async startSession(req, res) {
        try {
            const userId = req.userId;
            if (!userId) {
                res.status(401).json({ error: 'Not authenticated' });
                return;
            }
            const sessionData = await SessionService_1.default.createSession(userId);
            res.json(sessionData);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    /**
     * POST /session/keystroke - Submit keystroke data
     */
    async submitKeystroke(req, res) {
        try {
            const { sessionId, keystrokes, currentContent, pasteEvent } = req.body;
            if (!sessionId || !keystrokes) {
                res.status(400).json({ error: 'Session ID and keystrokes required' });
                return;
            }
            const sessionData = await SessionService_1.default.addKeystrokes({
                sessionId,
                keystrokes,
                currentContent,
                pasteEvent,
            });
            res.json(sessionData);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    /**
     * POST /session/end - End typing session
     */
    async endSession(req, res) {
        try {
            const { sessionId, finalContent } = req.body;
            if (!sessionId) {
                res.status(400).json({ error: 'Session ID required' });
                return;
            }
            const sessionData = await SessionService_1.default.endSession(sessionId, finalContent || '');
            // Trigger analysis
            const report = await AnalysisService_1.default.analyzeSession(sessionId);
            res.json({
                ...sessionData,
                analysisResult: report,
            });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    /**
     * GET /session/:id - Get session data
     */
    async getSession(req, res) {
        try {
            const { id } = req.params;
            const sessionData = await SessionService_1.default.getSession(id);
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
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    /**
     * GET /session - Get all sessions for user
     */
    async getUserSessions(req, res) {
        try {
            const userId = req.userId;
            if (!userId) {
                res.status(401).json({ error: 'Not authenticated' });
                return;
            }
            const sessions = await SessionService_1.default.getUserSessions(userId);
            res.json(sessions);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
exports.default = new SessionController();
//# sourceMappingURL=SessionController.js.map