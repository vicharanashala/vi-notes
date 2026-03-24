import { useState } from "react";
import { countWords, countSentences } from "./utils.js";

export default function WritingEditor({ text, onChange, onKeystroke, onPaste, pasteCount }) {
  const [focused, setFocused] = useState(false);

  return (
    <div className="vi-editor-pane">
      <div className="vi-editor-label">// writing session</div>

      <textarea
        className="vi-textarea"
        placeholder="Begin writing here. Your session is being monitored for authenticity signals…"
        value={text}
        onChange={e => onChange(e.target.value)}
        onKeyDown={onKeystroke}
        onPaste={onPaste}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        spellCheck={false}
      />

      <div className={`vi-underline ${focused ? "active" : ""}`} />

      <div className="vi-stats-bar">
        {[
          { label: "Words",     value: countWords(text) },
          { label: "Chars",     value: text.length },
          { label: "Sentences", value: countSentences(text) },
          { label: "Pastes",    value: pasteCount, warn: pasteCount > 0 },
        ].map(s => (
          <div className="vi-stat" key={s.label}>
            <div className="vi-stat-value" style={s.warn ? { color: "var(--warn)" } : {}}>
              {s.value}
            </div>
            <div className="vi-stat-label">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}