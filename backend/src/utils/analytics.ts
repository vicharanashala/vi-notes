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
export const calculateTypingSpeed = (
  totalKeystrokes: number,
  durationMs: number
): number => {
  if (durationMs === 0) return 0;
  const durationMinutes = durationMs / 1000 / 60;
  const avgCharsPerWord = 5;
  const words = totalKeystrokes / avgCharsPerWord;
  return Math.round(words / durationMinutes);
};

/**
 * Calculate standard deviation of inter-keystroke delays
 * Lower values indicate more consistent (potentially AI) typing
 */
export const calculateStandardDeviation = (delays: number[]): number => {
  if (delays.length === 0) return 0;

  const mean = delays.reduce((a, b) => a + b, 0) / delays.length;
  const variance =
    delays.reduce((sum, delay) => sum + Math.pow(delay - mean, 2), 0) /
    delays.length;
  return Math.sqrt(variance);
};

/**
 * Detect pauses (delays > threshold) in typing
 */
export const detectPauses = (
  keystrokes: KeystrokeData[],
  pauseThreshold: number = 500
): { count: number; durations: number[] } => {
  const pauses = keystrokes
    .filter((ks) => ks.delay > pauseThreshold)
    .map((ks) => ks.delay);

  return {
    count: pauses.length,
    durations: pauses,
  };
};

/**
 * Calculate average pause duration
 */
export const calculateAveragePauseDuration = (delays: number[]): number => {
  if (delays.length === 0) return 0;
  const pauseDelays = delays.filter((d) => d > 500);
  if (pauseDelays.length === 0) return 0;
  return Math.round(
    pauseDelays.reduce((a, b) => a + b, 0) / pauseDelays.length
  );
};

/**
 * Count backspaces and deletes
 */
export const countEdits = (keystrokes: KeystrokeData[]): { backspace: number; delete: number } => {
  let backspace = 0;
  let deleteCount = 0;

  keystrokes.forEach((ks) => {
    if (ks.key === 'Backspace') backspace++;
    if (ks.key === 'Delete') deleteCount++;
  });

  return { backspace, delete: deleteCount };
};

/**
 * Calculate average time between keystrokes
 */
export const calculateAverageKeyInterval = (delays: number[]): number => {
  if (delays.length === 0) return 0;
  return Math.round(delays.reduce((a, b) => a + b, 0) / delays.length);
};
