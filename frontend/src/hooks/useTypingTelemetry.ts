import { useRef, useState } from "react";
import type { ClipboardEvent, KeyboardEvent } from "react";
import { KeystrokeSample, PasteEventSample } from "../types";

export function useTypingTelemetry() {
  const [keystrokes, setKeystrokes] = useState<KeystrokeSample[]>([]);
  const [pasteEvents, setPasteEvents] = useState<PasteEventSample[]>([]);
  const keyDownTimesRef = useRef<Map<string, number>>(new Map());
  const lastKeyUpRef = useRef<number | null>(null);

  // Capture timing only. Do not store key names/values.
  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.repeat) {
      return;
    }

    keyDownTimesRef.current.set(event.code, Date.now());
  }

  function onKeyUp(event: KeyboardEvent<HTMLTextAreaElement>) {
    const upTs = Date.now();
    const downTs = keyDownTimesRef.current.get(event.code);
    keyDownTimesRef.current.delete(event.code);

    if (!downTs) {
      return;
    }

    const holdMs = upTs - downTs;
    const interKeyDelayMs = lastKeyUpRef.current ? upTs - lastKeyUpRef.current : null;
    lastKeyUpRef.current = upTs;

    const entry: KeystrokeSample = {
      downTs,
      upTs,
      holdMs,
      interKeyDelayMs
    };

    setKeystrokes((prev) => [...prev, entry]);
  }

  function onPaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const pastedText = event.clipboardData.getData("text");
    const entry: PasteEventSample = {
      timestamp: Date.now(),
      length: pastedText.length
    };

    setPasteEvents((prev) => [...prev, entry]);
  }

  function resetTelemetry() {
    setKeystrokes([]);
    setPasteEvents([]);
    keyDownTimesRef.current.clear();
    lastKeyUpRef.current = null;
  }

  return {
    keystrokes,
    pasteEvents,
    onKeyDown,
    onKeyUp,
    onPaste,
    resetTelemetry
  };
}
