import type { KeystrokeEvent, PasteEvent, SessionMetadata, PauseSegment } from '../types/session.types';

const PAUSE_THRESHOLD_MS = 2000; // gaps > 2s are considered pauses

export function computeSessionMetadata(
  keystrokeEvents: KeystrokeEvent[],
  pasteEvents: PasteEvent[],
  content: string
): SessionMetadata {
  const keydowns = keystrokeEvents.filter((e) => e.eventType === 'keydown');
  const backspaceCount = keydowns.filter((e) => e.key === 'Backspace').length;

  const dwellTimes = keystrokeEvents
    .map((e) => e.dwellTime)
    .filter((d): d is number => d !== undefined && d > 0);

  const flightTimes = keystrokeEvents
    .map((e) => e.flightTime)
    .filter((f): f is number => f !== undefined && f > 0);

  const avgDwellTime =
    dwellTimes.length > 0
      ? dwellTimes.reduce((a, b) => a + b, 0) / dwellTimes.length
      : 0;

  const avgFlightTime =
    flightTimes.length > 0
      ? flightTimes.reduce((a, b) => a + b, 0) / flightTimes.length
      : 0;

  // Typing speed (WPM)
  const totalWords = content.trim().split(/\s+/).filter(Boolean).length;
  const keydownTimestamps = keydowns.map((e) => e.timestamp).sort((a, b) => a - b);
  const totalDuration =
    keydownTimestamps.length >= 2
      ? keydownTimestamps[keydownTimestamps.length - 1] - keydownTimestamps[0]
      : 0;
  const avgTypingSpeed =
    totalDuration > 0 ? (totalWords / (totalDuration / 1000)) * 60 : 0;

  // Pause detection
  const pauseSegments: PauseSegment[] = [];
  for (let i = 1; i < keydownTimestamps.length; i++) {
    const gap = keydownTimestamps[i] - keydownTimestamps[i - 1];
    if (gap >= PAUSE_THRESHOLD_MS) {
      pauseSegments.push({
        startTime: keydownTimestamps[i - 1],
        duration: gap,
        positionInDocument: i,
      });
    }
  }

  const pastedCharacters = pasteEvents.reduce((sum, e) => sum + e.charCount, 0);

  return {
    totalDuration,
    totalKeystrokes: keydowns.length,
    totalCharacters: content.length,
    totalWords,
    pasteCount: pasteEvents.length,
    pastedCharacters,
    avgTypingSpeed: Math.round(avgTypingSpeed * 10) / 10,
    avgDwellTime: Math.round(avgDwellTime * 10) / 10,
    avgFlightTime: Math.round(avgFlightTime * 10) / 10,
    backspaceCount,
    pauseSegments,
  };
}
