/**
 * Shared types between Frontend, Backend, and Electron
 */
export interface User {
    _id: string;
    name: string;
    email: string;
    googleId: string;
    role: 'student' | 'teacher';
    profileImage?: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface Keystroke {
    key: string;
    downTime: number;
    upTime: number;
    delay: number;
}
export interface PasteEvent {
    timestamp: number;
    textLength: number;
    position: number;
}
export interface TextSnapshot {
    timestamp: number;
    content: string;
    wordCount: number;
}
export interface SessionData {
    userId: string;
    sessionId: string;
    content: string;
    keystrokes: Keystroke[];
    textSnapshots: TextSnapshot[];
    pasteEvents: PasteEvent[];
    startTime: Date;
    endTime?: Date;
    typingStats?: TypingStats;
    authenticityScore?: number;
    flags?: string[];
}
export interface TypingStats {
    totalKeystrokes: number;
    averageTypingSpeed: number;
    stdDeviation: number;
    backspaceCount: number;
    deleteCount: number;
    pasteCount: number;
    totalPauseDuration: number;
    averagePauseDuration: number;
    averageKeyInterval: number;
}
export interface AnalysisResult {
    authenticityScore: number;
    flags: {
        type: string;
        severity: 'low' | 'medium' | 'high';
        description: string;
    }[];
    summary: string;
    metrics: {
        typingConsistency: number;
        pausePatterns: number;
        editFrequency: number;
        pasteUsage: number;
    };
}
export interface Report {
    _id: string;
    userId: string;
    sessionId: string;
    sessionData: SessionData;
    analysisResult: AnalysisResult;
    createdAt: Date;
    updatedAt: Date;
}
export interface AuthUser {
    _id: string;
    name: string;
    email: string;
    role: 'student' | 'teacher';
}
export interface AuthResponse {
    success: boolean;
    user: AuthUser;
    token: string;
}
export interface SessionStartRequest {
    userId: string;
    sessionTitle?: string;
}
export interface SessionEndRequest {
    sessionId: string;
    finalContent: string;
}
export interface KeystrokeEvent {
    key: string;
    downTime: number;
    upTime: number;
    delay: number;
}
export interface KeystrokeSubmitRequest {
    sessionId: string;
    keystrokes: KeystrokeEvent[];
    currentContent: string;
    pasteEvent?: {
        textLength: number;
        position: number;
    };
}
//# sourceMappingURL=index.d.ts.map