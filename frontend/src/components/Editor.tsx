import { useEffect, useMemo, useState } from "react";
import type { ClipboardEvent } from "react";
import { saveWritingSession } from "../api/sessions";
import { useTypingTelemetry } from "../hooks/useTypingTelemetry";

interface EditorProps {
  onSaved: () => Promise<void>;
}

export function Editor({ onSaved }: EditorProps) {
  const [text, setText] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState("");
  const [isWarningVisible, setIsWarningVisible] = useState(false);
  const [isStrongWarning, setIsStrongWarning] = useState(false);
  const [warningVersion, setWarningVersion] = useState(0);
  const [isEditorPasteHighlighted, setIsEditorPasteHighlighted] = useState(false);
  const { keystrokes, pasteEvents, onKeyDown, onKeyUp, onPaste, resetTelemetry } = useTypingTelemetry();

  useEffect(() => {
    if (!isWarningVisible) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setIsWarningVisible(false);
    }, 4000);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [isWarningVisible, warningVersion]);

  useEffect(() => {
    if (!isEditorPasteHighlighted) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setIsEditorPasteHighlighted(false);
    }, 2000);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [isEditorPasteHighlighted]);

  const telemetrySummary = useMemo(() => {
    const totalPasteChars = pasteEvents.reduce((sum, event) => sum + event.length, 0);
    return {
      keystrokeCount: keystrokes.length,
      pasteCount: pasteEvents.length,
      totalPasteChars
    };
  }, [keystrokes.length, pasteEvents]);

  async function handleSaveSession() {
    if (!text.trim()) {
      setStatus("Please write some text before saving.");
      return;
    }

    setIsSaving(true);
    setStatus(null);

    try {
      await saveWritingSession({
        text,
        keystrokes,
        pasteEvents
      });

      await onSaved();
      setStatus("Session saved successfully.");
      setText("");
      resetTelemetry();
    } catch {
      setStatus("Failed to save session.");
    } finally {
      setIsSaving(false);
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const pastedLength = event.clipboardData.getData("text").length;
    onPaste(event);

    if (pastedLength > 50) {
      setWarningMessage("Large pasted content detected!");
      setIsStrongWarning(true);
    } else {
      setWarningMessage("Pasted content detected. This may affect authenticity score.");
      setIsStrongWarning(false);
    }

    setIsWarningVisible(true);
    setWarningVersion((prev) => prev + 1);
    setIsEditorPasteHighlighted(true);
  }

  return (
    <section className="panel">
      <h2>Writing Editor</h2>
      <p className="subtle-text">Type naturally. Keystroke timing and paste metadata are captured without storing key values.</p>

      <div
        className={`paste-warning ${isWarningVisible ? "show" : "hide"} ${
          isStrongWarning ? "strong" : "normal"
        }`}
        role="alert"
        aria-live="assertive"
      >
        {warningMessage}
      </div>

      <textarea
        className={`editor ${isEditorPasteHighlighted ? "editor-paste-highlight" : ""}`}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onPaste={handlePaste}
        placeholder="Start writing here..."
        rows={10}
      />

      <div className="telemetry">
        <p>Keystrokes: {telemetrySummary.keystrokeCount}</p>
        <p>Pastes: {telemetrySummary.pasteCount}</p>
        <p>Pasted chars: {telemetrySummary.totalPasteChars}</p>
      </div>

      <button onClick={handleSaveSession} disabled={isSaving}>
        {isSaving ? "Saving..." : "Save Writing Session"}
      </button>

      {status && <p className="status-text">{status}</p>}
    </section>
  );
}
