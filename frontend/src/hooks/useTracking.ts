import { useEffect, useState, useRef } from 'react';
import { KeystrokeEvent } from '../../../shared/types';

interface UseKeyTrackingOptions {
  enabled: boolean;
  onKeystrokesCollected?: (keystrokes: KeystrokeEvent[]) => void;
  batchSize?: number; // Send keystrokes in batches
}

/**
 * Hook to track keyboard events
 */
export const useKeyTracking = (options: UseKeyTrackingOptions) => {
  const [keystrokes, setKeystrokes] = useState<KeystrokeEvent[]>([]);
  const [pasteDetected, setPasteDetected] = useState(false);
  const keystrokesRef = useRef<Map<string, number>>(new Map()); // Track key down times
  const lastKeystrokeRef = useRef<number>(0);

  const batchSize = options.batchSize || 10;

  useEffect(() => {
    if (!options.enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key;
      const downTime = Date.now();

      // Store down time for this key
      keystrokesRef.current.set(`${key}_down`, downTime);

      // Detect paste (Ctrl+V or Cmd+V)
      if ((event.ctrlKey || event.metaKey) && key === 'v') {
        setPasteDetected(true);
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const key = event.key;
      const upTime = Date.now();
      const downTime = keystrokesRef.current.get(`${key}_down`) || upTime;

      // Calculate delay from last keystroke
      const delay = lastKeystrokeRef.current === 0 ? 0 : upTime - lastKeystrokeRef.current;

      const keystroke: KeystrokeEvent = {
        key,
        downTime,
        upTime,
        delay: Math.max(0, delay),
      };

      setKeystrokes((prev) => {
        const updated = [...prev, keystroke];

        // Send keystrokes in batches
        if (updated.length >= batchSize && options.onKeystrokesCollected) {
          options.onKeystrokesCollected(updated);
          return [];
        }

        return updated;
      });

      lastKeystrokeRef.current = upTime;
      keystrokesRef.current.delete(`${key}_down`);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [options.enabled, batchSize, options.onKeystrokesCollected]);

  return {
    keystrokes,
    pasteDetected,
    clearKeystrokes: () => setKeystrokes([]),
    clearPasteDetection: () => setPasteDetected(false),
  };
};

/**
 * Hook to track typing metrics
 */
export const useTypingMetrics = (content: string, isRecording: boolean) => {
  const [wordCount, setWordCount] = useState(0);
  const [characterCount, setCharacterCount] = useState(0);
  const [typingSpeed, setTypingSpeed] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const lastLengthRef = useRef(0);

  // Update metrics when content changes
  useEffect(() => {
    const words = content.trim().split(/\s+/).length;
    const chars = content.length;
    
    setCharacterCount(chars);
    setWordCount(content.trim() === '' ? 0 : words);

    if (isRecording && startTimeRef.current === null) {
      startTimeRef.current = Date.now();
    }
  }, [content, isRecording]);

  // Update elapsed time and typing speed
  useEffect(() => {
    if (!isRecording || startTimeRef.current === null) return;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current!;
      setElapsedTime(elapsed);

      // Calculate WPM (Words Per Minute)
      const minutes = elapsed / 1000 / 60;
      const words = content.trim().split(/\s+/).length;
      const wpm = minutes > 0 ? Math.round(words / minutes) : 0;
      setTypingSpeed(wpm);
    }, 500);

    return () => clearInterval(interval);
  }, [isRecording, content]);

  const reset = () => {
    setWordCount(0);
    setCharacterCount(0);
    setTypingSpeed(0);
    setElapsedTime(0);
    startTimeRef.current = null;
    lastLengthRef.current = 0;
  };

  return {
    wordCount,
    characterCount,
    typingSpeed,
    elapsedTime,
    reset,
  };
};
