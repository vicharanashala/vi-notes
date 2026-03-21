import { Session } from '../models/Session';
import { Report } from '../models/Report';
import {
  Keystroke,
  KeystrokeSubmitRequest,
  SessionData,
  TypingStats,
} from '../../../shared/types/index';
import {
  calculateTypingSpeed,
  calculateStandardDeviation,
  detectPauses,
  calculateAveragePauseDuration,
  countEdits,
  calculateAverageKeyInterval,
} from '../utils/analytics';
import { v4 as uuidv4 } from 'uuid';

/**
 * Service for handling typing sessions and keystroke data
 */
class SessionService {
  /**
   * Create a new typing session
   */
  async createSession(userId: string): Promise<SessionData> {
    const sessionId = uuidv4();
    const session = await Session.create({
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
  async addKeystrokes({
    sessionId,
    keystrokes,
    currentContent,
    pasteEvent,
  }: KeystrokeSubmitRequest): Promise<SessionData> {
    const session = await Session.findById(sessionId);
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
  async endSession(
    sessionId: string,
    finalContent: string
  ): Promise<SessionData> {
    const session = await Session.findById(sessionId);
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
  async getSession(sessionId: string): Promise<SessionData | null> {
    const session = await Session.findById(sessionId);
    return session ? this.sessionToData(session) : null;
  }

  /**
   * Get all sessions for a user
   */
  async getUserSessions(userId: string): Promise<SessionData[]> {
    const sessions = await Session.find({ userId }).sort({
      createdAt: -1,
    });
    return sessions.map((s) => this.sessionToData(s));
  }

  /**
   * Delete a session for a user
   */
  async deleteSession(userId: string, sessionId: string): Promise<void> {
    const session = await Session.findById(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    if (session.userId !== userId) {
      throw new Error('Not authorized');
    }

    await Report.deleteMany({ sessionId });
    await Session.findByIdAndDelete(sessionId);
  }

  /**
   * Calculate typing statistics from keystrokes
   */
  private calculateTypingStats(keystrokes: Keystroke[]): TypingStats {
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

    const edits = countEdits(keystrokes as any);
    const pauses = detectPauses(keystrokes as any);

    return {
      totalKeystrokes: keystrokes.length,
      averageTypingSpeed: calculateTypingSpeed(keystrokes.length, duration),
      stdDeviation: calculateStandardDeviation(delays),
      backspaceCount: edits.backspace,
      deleteCount: edits.delete,
      pasteCount: 0, // Will be handled separately
      totalPauseDuration: pauses.durations.reduce((a, b) => a + b, 0),
      averagePauseDuration: calculateAveragePauseDuration(delays),
      averageKeyInterval: calculateAverageKeyInterval(delays),
    };
  }

  /**
   * Convert session document to data object
   */
  private sessionToData(session: any): SessionData {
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

export default new SessionService();
