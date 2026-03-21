import { Session } from '../models/Session';
import { Report } from '../models/Report';
import {
  AnalysisResult,
} from '../../../shared/types/index';

/**
 * Service for AI detection and authenticity analysis
 */
class AnalysisService {
  /**
   * Analyze session for AI-generated content indicators
   */
  async analyzeSession(sessionId: string): Promise<AnalysisResult> {
    const session = await Session.findById(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    const stats = session.typingStats;
    if (!stats) {
      throw new Error('Session statistics not found');
    }

    // Initialize flag array
    const flags: Array<{
      type: string;
      severity: 'low' | 'medium' | 'high';
      description: string;
    }> = [];

    // Analyze typing speed consistency
    const speedConsistency = this.analyzeTypingConsistency(stats.stdDeviation);

    if (stats.stdDeviation < 50) {
      flags.push({
        type: 'LOW_TYPING_VARIANCE',
        severity: 'high',
        description:
          'Very consistent typing speed detected. Humans typically vary their speed.',
      });
    } else if (stats.stdDeviation < 100) {
      flags.push({
        type: 'MODERATE_TYPING_VARIANCE',
        severity: 'medium',
        description: 'Typing speed is relatively consistent.',
      });
    }

    // Analyze pause patterns
    const avgPause = stats.averagePauseDuration;
    if (avgPause < 100) {
      flags.push({
        type: 'NO_NATURAL_PAUSES',
        severity: 'high',
        description:
          'No natural pauses detected between thought units. AI typically writes continuously.',
      });
    }

    // Analyze editing behavior
    const editFrequency = (stats.backspaceCount + stats.deleteCount) /
      Math.max(stats.totalKeystrokes, 1);
    if (editFrequency < 0.01) {
      flags.push({
        type: 'MINIMAL_EDITING',
        severity: 'medium',
        description:
          'Very little editing detected. Humans typically make more mistakes.',
      });
    }

    // Analyze paste usage
    if (session.pasteEvents.length > 0) {
      const totalPastedChars = session.pasteEvents.reduce(
        (sum, event) => sum + event.textLength,
        0
      );
      const pastePercentage = (totalPastedChars / session.content.length) * 100;

      if (pastePercentage > 30) {
        flags.push({
          type: 'HIGH_PASTE_USAGE',
          severity: 'high',
          description: `${pastePercentage.toFixed(1)}% of content appears to be pasted.`,
        });
      }
    }

    // Calculate authenticity score (0-100, higher = more human-like)
    let score = 100;

    // Deduct points for suspicious patterns
    if (stats.stdDeviation < 50) score -= 25;
    if (stats.stdDeviation < 100) score -= 10;
    if (avgPause < 100) score -= 20;
    if (editFrequency < 0.01) score -= 15;
    if (session.pasteEvents.length > 2) score -= 20;

    score = Math.max(0, Math.min(100, score));

    // Generate summary
    const summary = this.generateSummary(score, flags);

    // Save analysis result
    const report = await Report.create({
      userId: session.userId,
      sessionId,
      analysisResult: {
        authenticityScore: score,
        flags,
        summary,
        metrics: {
          typingConsistency: speedConsistency,
          pausePatterns: avgPause,
          editFrequency: editFrequency * 100,
          pasteUsage: (session.pasteEvents.length / stats.totalKeystrokes) * 100,
        },
      },
    });

    // Update session with score and flags
    session.authenticityScore = score;
    session.flags = flags.map((f) => f.type);
    await session.save();

    return report.analysisResult;
  }

  /**
   * Calculate typing consistency score
   */
  private analyzeTypingConsistency(stdDeviation: number): number {
    // Lower std deviation = more consistent = higher score
    const consistency = Math.max(0, 100 - stdDeviation * 2);
    return Math.round(consistency);
  }

  /**
   * Generate human-readable summary
   */
  private generateSummary(
    score: number,
    flags: Array<{ type: string; severity: string; description: string }>
  ): string {
    let summary = '';

    if (score >= 80) {
      summary =
        'High confidence this is human-written. Natural typing patterns detected.';
    } else if (score >= 60) {
      summary =
        'Moderate confidence this is human-written. Some natural patterns detected.';
    } else if (score >= 40) {
      summary =
        'Mixed indicators. Some patterns suggest AI generation. Manual review recommended.';
    } else if (score >= 20) {
      summary =
        'High suspicion of AI generation. Multiple AI indicators detected.';
    } else {
      summary =
        'Very likely AI-generated. Strong indicators of AI authorship detected.';
    }

    const highSeverityFlags = flags
      .filter((f) => f.severity === 'high')
      .map((f) => f.type);
    if (highSeverityFlags.length > 0) {
      summary +=
        ` Flags: ${highSeverityFlags.join(', ')}.`;
    }

    return summary;
  }

  /**
   * Get report for a session
   */
  async getReport(sessionId: string): Promise<any> {
    return await Report.findOne({ sessionId });
  }

  /**
   * Get all reports for a user
   */
  async getUserReports(userId: string): Promise<any[]> {
    return await Report.find({ userId }).sort({ createdAt: -1 });
  }
}

export default new AnalysisService();
