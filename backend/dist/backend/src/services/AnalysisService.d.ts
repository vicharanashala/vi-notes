import { AnalysisResult } from '../../../shared/types/index';
/**
 * Service for AI detection and authenticity analysis
 */
declare class AnalysisService {
    /**
     * Analyze session for AI-generated content indicators
     */
    analyzeSession(sessionId: string): Promise<AnalysisResult>;
    /**
     * Calculate typing consistency score
     */
    private analyzeTypingConsistency;
    /**
     * Generate human-readable summary
     */
    private generateSummary;
    /**
     * Get report for a session
     */
    getReport(sessionId: string): Promise<any>;
    /**
     * Get all reports for a user
     */
    getUserReports(userId: string): Promise<any[]>;
}
declare const _default: AnalysisService;
export default _default;
//# sourceMappingURL=AnalysisService.d.ts.map