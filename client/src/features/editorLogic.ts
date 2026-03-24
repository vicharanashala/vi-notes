import { useState, useRef } from "react";
import {
  detectPasteShortcut,
  handlePasteEvent,
  detectLargeInsert
} from "./pasteDetection";

export const useEditor = () => {
  const [text, setText] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const prevTextRef = useRef("");

  const lastPasteSizeRef = useRef<number | null>(null);

  const addWarning = (msg: string) => {
    setWarnings((prev) => [...prev, msg]);
  };

  const removePasteWarnings = () => {
    setWarnings((prev) =>
      prev.filter(
        (w) =>
          !w.includes("Paste detected") &&
          !w.includes("Suspicious") &&
          !w.includes("Ctrl+V")
      )
    );
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;

    const result = detectLargeInsert(prevTextRef.current, newText);

    // 🔥 Detect paste fallback
    if (result.isPaste && result.isLargePaste) {
      addWarning("⚠️ Large paste detected (fallback)");
      lastPasteSizeRef.current = result.insertedTextLength || newText.length;
    }

    // 🔥 Detect removal of pasted content
    if (
      lastPasteSizeRef.current &&
      newText.length < prevTextRef.current.length
    ) {
      // If large chunk removed
      if (newText.length < prevTextRef.current.length - 20) {
        removePasteWarnings();
        lastPasteSizeRef.current = null;
      }
    }

    prevTextRef.current = newText;
    setText(newText);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (detectPasteShortcut(e.nativeEvent)) {
      addWarning("⌨️ Ctrl+V detected");
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const result = handlePasteEvent(e.nativeEvent);

    addWarning("📋 Paste detected");

    if (result.isLargePaste) {
      addWarning("🚨 Suspicious large paste!");
      lastPasteSizeRef.current = result.pastedTextLength || 50;
    }
  };

  return {
    text,
    warnings,
    handleChange,
    handleKeyDown,
    handlePaste
  };
};