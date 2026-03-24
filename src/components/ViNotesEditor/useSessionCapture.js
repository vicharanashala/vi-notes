import { useState, useCallback, useRef } from "react";
import { countWords } from "./utils.js";

export function useSessionCapture() {
  const [events, setEvents] = useState([]);
  const lastKeyTime = useRef(null);

  const push = useCallback((evt) => {
    setEvents(prev => [evt, ...prev].slice(0, 80));
  }, []);

  const addKeystroke = useCallback(() => {
    const now = Date.now();
    const gap = lastKeyTime.current ? now - lastKeyTime.current : null;
    lastKeyTime.current = now;

    push({
      id: `k-${now}-${Math.random()}`,
      type: "typing",
      ts: now,
      gap,
    });
  }, [push]);

  const addPaste = useCallback((e) => {
    const text = e.clipboardData?.getData("text") ?? "";
    push({
      id: `p-${Date.now()}-${Math.random()}`,
      type: "paste",
      ts: Date.now(),
      charCount: text.length,
      wordCount: countWords(text),
    });
  }, [push]);

  return { events, addKeystroke, addPaste };
}