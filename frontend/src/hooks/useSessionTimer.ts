import { useState, useEffect, useRef, useCallback } from 'react';

export const useSessionTimer = () => {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const elapsedRef = useRef(0); // ref to avoid stale closure in start()

  // Keep ref in sync with state
  useEffect(() => { elapsedRef.current = elapsed; }, [elapsed]);

  const start = useCallback(() => {
    if (running) return;
    // Use ref value — always current, no stale closure
    startTimeRef.current = Date.now() - elapsedRef.current * 1000;
    setRunning(true);
  }, [running]);

  const pause = useCallback(() => setRunning(false), []);

  const reset = useCallback(() => {
    setRunning(false);
    setElapsed(0);
    elapsedRef.current = 0;
    startTimeRef.current = null;
  }, []);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        if (startTimeRef.current !== null) {
          setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
        }
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  const format = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
    return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  };

  return { elapsed, running, formatted: format(elapsed), start, pause, reset };
};
