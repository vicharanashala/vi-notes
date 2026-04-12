import { useRef, useCallback } from 'react';
import type { KeystrokeEvent } from '../types/session.types';

const IGNORED_KEYS = new Set(['Meta', 'Control', 'Alt', 'Shift', 'CapsLock', 'Tab', 'Escape', 'F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12']);

export const useKeystrokeCapture = () => {
  const eventsRef = useRef<KeystrokeEvent[]>([]);
  const keyDownTimesRef = useRef<Map<string, number>>(new Map());
  const lastKeyDownTimeRef = useRef<number | null>(null);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (IGNORED_KEYS.has(e.key)) return;
    const ts = Date.now();

    const flightTime = lastKeyDownTimeRef.current !== null
      ? ts - lastKeyDownTimeRef.current
      : undefined;

    keyDownTimesRef.current.set(e.key, ts);
    lastKeyDownTimeRef.current = ts;

    eventsRef.current.push({
      key: e.key,
      eventType: 'keydown',
      timestamp: ts,
      flightTime,
    });
  }, []);

  const handleKeyUp = useCallback((e: React.KeyboardEvent) => {
    if (IGNORED_KEYS.has(e.key)) return;
    const ts = Date.now();
    const downTime = keyDownTimesRef.current.get(e.key);
    const dwellTime = downTime !== undefined ? ts - downTime : undefined;
    keyDownTimesRef.current.delete(e.key);

    eventsRef.current.push({
      key: e.key,
      eventType: 'keyup',
      timestamp: ts,
      dwellTime,
    });
  }, []);

  const getEvents = useCallback(() => [...eventsRef.current], []);

  const reset = useCallback(() => {
    eventsRef.current = [];
    keyDownTimesRef.current.clear();
    lastKeyDownTimeRef.current = null;
  }, []);

  return { handleKeyDown, handleKeyUp, getEvents, reset };
};
