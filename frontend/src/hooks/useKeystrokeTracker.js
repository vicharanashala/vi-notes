import { useRef, useCallback } from 'react';

const useKeystrokeTracker = () => {
  const dataRef = useRef({
    keystrokes: [],
    deletions: 0,
    bursts: 0,
    pauses: [],
    lastKeyTime: null,
    inBurst: false,
    burstTimer: null,
    startedAt: null,
  });

  const start = useCallback(() => {
    dataRef.current = {
      keystrokes: [],
      deletions: 0,
      bursts: 0,
      pauses: [],
      lastKeyTime: null,
      inBurst: false,
      burstTimer: null,
      startedAt: Date.now(),
    };
  }, []);

  const recordKey = useCallback((key) => {
    const d = dataRef.current;
    const now = Date.now();
    const isDel = key === 'Backspace' || key === 'Delete';

    let gap = null;
    if (d.lastKeyTime !== null) {
      gap = now - d.lastKeyTime;
      d.pauses.push(gap);

      if (gap < 180) {
        if (!d.inBurst) {
          d.inBurst = true;
          d.bursts++;
        }
        clearTimeout(d.burstTimer);
        d.burstTimer = setTimeout(() => {
          d.inBurst = false;
        }, 500);
      }
    }

    d.lastKeyTime = now;
    d.keystrokes.push({ t: now, k: key, gap });
    if (isDel) d.deletions++;
  }, []);

  const getSnapshot = useCallback(() => {
    const d = dataRef.current;
    return {
      keystrokes: [...d.keystrokes],
      totalKeystrokes: d.keystrokes.length,
      deletions: d.deletions,
      bursts: d.bursts,
      pauses: [...d.pauses],
      startedAt: d.startedAt,
      duration: d.startedAt ? Math.round((Date.now() - d.startedAt) / 1000) : 0,
    };
  }, []);

  const getLiveStats = useCallback(() => {
    const d = dataRef.current;
    const pauses = d.pauses;
    const avgPause =
      pauses.length > 0
        ? Math.round(pauses.reduce((a, b) => a + b, 0) / pauses.length)
        : null;

    let score = null;
    if (d.keystrokes.length >= 5) {
      const mean = avgPause || 1;
      const variance =
        pauses.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(pauses.length, 1);
      const cv = Math.sqrt(variance) / mean;
      const delRatio =
        d.keystrokes.length > 0 ? d.deletions / d.keystrokes.length : 0;

      score = 60;
      if (cv > 0.4 && cv < 2.5) score += 20;
      if (delRatio > 0.02 && delRatio < 0.25) score += 15;
      if (d.bursts > 0) score += 5;
      score = Math.min(99, Math.max(30, score));
    }

    const recentGaps = pauses.slice(-12);

    return {
      totalKeystrokes: d.keystrokes.length,
      deletions: d.deletions,
      bursts: d.bursts,
      avgPause,
      authenticityScore: score,
      recentGaps,
    };
  }, []);

  return { start, recordKey, getSnapshot, getLiveStats };
};

export default useKeystrokeTracker;