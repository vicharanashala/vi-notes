"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const Session_1 = require("../models/Session");
const analytics_1 = require("../utils/analytics");
const uuid_1 = require("uuid");
/**
 * Service for handling typing sessions and keystroke data
 */
class SessionService {
    /**
     * Create a new typing session
     */
    async createSession(userId) {
        const sessionId = (0, uuid_1.v4)();
        const session = await Session_1.Session.create({
            userId,
            keystrokes: [],
            textSnapshots: [],
            pasteEvents: [],
            startTime: new Date(),
        });
        return {
            userId,
            sessionId: session._id.toString(),
            content: '',
            keystrokes: [],
            textSnapshots: [],
            pasteEvents: [],
            startTime: session.startTime,
        };
    }
    /**
     * Add keystrokes to session
     */
    async addKeystrokes({ sessionId, keystrokes, currentContent, pasteEvent, }) {
        const session = await Session_1.Session.findById(sessionId);
        if (!session) {
            throw new Error('Session not found');
        }
        // Add keystrokes
        session.keystrokes.push(...keystrokes);
        // Add text snapshot
        if (currentContent) {
            session.textSnapshots.push({
                timestamp: Date.now(),
                content: currentContent,
                wordCount: currentContent.split(/\s+/).length,
            });
            session.content = currentContent;
        }
        // Add paste event if detected
        if (pasteEvent) {
            session.pasteEvents.push({
                timestamp: Date.now(),
                textLength: pasteEvent.textLength,
                position: pasteEvent.position,
            });
        }
        await session.save();
        return this.sessionToData(session);
    }
    /**
     * End session and calculate statistics
     */
    async endSession(sessionId, finalContent) {
        const session = await Session_1.Session.findById(sessionId);
        if (!session) {
            throw new Error('Session not found');
        }
        session.endTime = new Date();
        session.content = finalContent;
        // Calculate typing statistics
        const stats = this.calculateTypingStats(session.keystrokes);
        session.typingStats = stats;
        await session.save();
        return this.sessionToData(session);
    }
    /**
     * Get session by ID
     */
    async getSession(sessionId) {
        const session = await Session_1.Session.findById(sessionId);
        return session ? this.sessionToData(session) : null;
    }
    /**
     * Get all sessions for a user
     */
    async getUserSessions(userId) {
        const sessions = await Session_1.Session.find({ userId }).sort({
            createdAt: -1,
        });
        return sessions.map((s) => this.sessionToData(s));
    }
    /**
     * Calculate typing statistics from keystrokes
     */
    calculateTypingStats(keystrokes) {
        if (keystrokes.length === 0) {
            return {
                totalKeystrokes: 0,
                averageTypingSpeed: 0,
                stdDeviation: 0,
                backspaceCount: 0,
                deleteCount: 0,
                pasteCount: 0,
                totalPauseDuration: 0,
                averagePauseDuration: 0,
                averageKeyInterval: 0,
            };
        }
        const delays = keystrokes.map((k) => k.delay).filter((d) => d > 0);
        const duration = keystrokes[keystrokes.length - 1].upTime -
            keystrokes[0].downTime || 1;
        const edits = (0, analytics_1.countEdits)(keystrokes);
        const pauses = (0, analytics_1.detectPauses)(keystrokes);
        return {
            totalKeystrokes: keystrokes.length,
            averageTypingSpeed: (0, analytics_1.calculateTypingSpeed)(keystrokes.length, duration),
            stdDeviation: (0, analytics_1.calculateStandardDeviation)(delays),
            backspaceCount: edits.backspace,
            deleteCount: edits.delete,
            pasteCount: 0, // Will be handled separately
            totalPauseDuration: pauses.durations.reduce((a, b) => a + b, 0),
            averagePauseDuration: (0, analytics_1.calculateAveragePauseDuration)(delays),
            averageKeyInterval: (0, analytics_1.calculateAverageKeyInterval)(delays),
        };
    }
    /**
     * Convert session document to data object
     */
    sessionToData(session) {
        return {
            userId: session.userId,
            sessionId: session._id.toString(),
            content: session.content,
            keystrokes: session.keystrokes,
            textSnapshots: session.textSnapshots,
            pasteEvents: session.pasteEvents,
            startTime: session.startTime,
            endTime: session.endTime,
            typingStats: session.typingStats,
            authenticityScore: session.authenticityScore,
            flags: session.flags,
        };
    }
}
exports.default = new SessionService();
//# sourceMappingURL=SessionService.js.map