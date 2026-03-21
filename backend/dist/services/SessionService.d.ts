import { KeystrokeSubmitRequest, SessionData } from '../../../shared/types/index';
/**
 * Service for handling typing sessions and keystroke data
 */
declare class SessionService {
    /**
     * Create a new typing session
     */
    createSession(userId: string): Promise<SessionData>;
    /**
     * Add keystrokes to session
     */
    addKeystrokes({ sessionId, keystrokes, currentContent, pasteEvent, }: KeystrokeSubmitRequest): Promise<SessionData>;
    /**
     * End session and calculate statistics
     */
    endSession(sessionId: string, finalContent: string): Promise<SessionData>;
    /**
     * Get session by ID
     */
    getSession(sessionId: string): Promise<SessionData | null>;
    /**
     * Get all sessions for a user
     */
    getUserSessions(userId: string): Promise<SessionData[]>;
    /**
     * Calculate typing statistics from keystrokes
     */
    private calculateTypingStats;
    /**
     * Convert session document to data object
     */
    private sessionToData;
}
declare const _default: SessionService;
export default _default;
//# sourceMappingURL=SessionService.d.ts.map