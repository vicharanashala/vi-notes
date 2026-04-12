import { useRef, useCallback } from 'react';
import type { PasteEvent } from '../types/session.types';

export const usePasteDetection = () => {
  const pasteEventsRef = useRef<PasteEvent[]>([]);

  const handlePaste = useCallback((e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pasted = e.clipboardData.getData('text') || '';
    if (!pasted) return;

    const charCount = pasted.length;
    const wordCount = pasted.trim().split(/\s+/).filter(Boolean).length;
    const position = (e.target as HTMLTextAreaElement).selectionStart ?? 0;

    pasteEventsRef.current.push({
      timestamp: Date.now(),
      charCount,
      wordCount,
      position,
    });
  }, []);

  const getPasteEvents = useCallback(() => [...pasteEventsRef.current], []);

  const reset = useCallback(() => {
    pasteEventsRef.current = [];
  }, []);

  return { handlePaste, getPasteEvents, reset };
};
