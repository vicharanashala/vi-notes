import { formatTime } from "./utils.js";

export default function PasteAlert({ event, onClose }) {
  if (!event) return null;

  return (
    <div className="vi-paste-alert">
      <span className="vi-paste-alert-icon">⚠</span>
      <div className="vi-paste-alert-text">
        Paste detected — <strong>{event.charCount} characters</strong> ({event.wordCount} words) at {formatTime(event.ts)}. Logged.
      </div>
      <button className="vi-paste-alert-dismiss" onClick={onClose}>✕</button>
    </div>
  );
}