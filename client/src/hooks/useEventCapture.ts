import { useEffect } from "react";
import type { EditorEvent } from "../types/event";
import { addEventToBuffer, setSessionId } from "../services/eventBuffer";

export const useEventCapture = (
  ref: React.RefObject<HTMLDivElement | null>,
  sessionId: string
) => {
  useEffect(() => {
    if (!sessionId) {
      setSessionId("");
      return;
    }

    setSessionId(sessionId);

    const el = ref.current;
    if (!el) return;

    const ignoredKeys = ["Shift", "Alt", "Control", "Meta"];

    const handleKeyDown = (e: KeyboardEvent) => {

      if (ignoredKeys.includes(e.key)) return;

  
      if (e.key === "Backspace") {
        const event: EditorEvent = {
          sessionId,
          type: "delete",
          key: e.key,
          timestamp: Date.now(),
        };
        addEventToBuffer(event);
        return;
      }

      if (e.key.length > 1) return;

      const event: EditorEvent = {
        sessionId,
        type: "keydown",
        key: e.key,
        timestamp: Date.now(),
      };

      addEventToBuffer(event);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (ignoredKeys.includes(e.key)) return;

      
      if (e.key.length > 1) return;

      const event: EditorEvent = {
        sessionId,
        type: "keyup",
        key: e.key,
        timestamp: Date.now(),
      };

      addEventToBuffer(event);
    };

    const handlePaste = (e: ClipboardEvent) => {
      const pastedText = e.clipboardData?.getData("text") || "";

      const event: EditorEvent = {
        sessionId,
        type: "paste",
        timestamp: Date.now(),
        pasteLength: pastedText.length,
      };

      addEventToBuffer(event);
    };

    el.addEventListener("keydown", handleKeyDown);
    el.addEventListener("keyup", handleKeyUp);
    el.addEventListener("paste", handlePaste);

    return () => {
      el.removeEventListener("keydown", handleKeyDown);
      el.removeEventListener("keyup", handleKeyUp);
      el.removeEventListener("paste", handlePaste);
    };
  }, [ref, sessionId]);
};