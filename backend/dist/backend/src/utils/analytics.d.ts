/**
 * Utility function to calculate typing statistics
 */
interface KeystrokeData {
    key: string;
    downTime: number;
    upTime: number;
    delay: number;
}
/**
 * Calculate average typing speed in Words Per Minute (WPM)
 * Assuming average word length of 5 characters
 */
export declare const calculateTypingSpeed: (totalKeystrokes: number, durationMs: number) => number;
/**
 * Calculate standard deviation of inter-keystroke delays
 * Lower values indicate more consistent (potentially AI) typing
 */
export declare const calculateStandardDeviation: (delays: number[]) => number;
/**
 * Detect pauses (delays > threshold) in typing
 */
export declare const detectPauses: (keystrokes: KeystrokeData[], pauseThreshold?: number) => {
    count: number;
    durations: number[];
};
/**
 * Calculate average pause duration
 */
export declare const calculateAveragePauseDuration: (delays: number[]) => number;
/**
 * Count backspaces and deletes
 */
export declare const countEdits: (keystrokes: KeystrokeData[]) => {
    backspace: number;
    delete: number;
};
/**
 * Calculate average time between keystrokes
 */
export declare const calculateAverageKeyInterval: (delays: number[]) => number;
export {};
//# sourceMappingURL=analytics.d.ts.map