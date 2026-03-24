import React, { useRef, useState } from 'react';

type KeystrokeEventType = 'down' | 'up';

interface KeystrokeSample {
  t: number; // absolute timestamp (ms since epoch)
  dt: number | null; // ms since previous event
  kind: KeystrokeEventType;
  isCharKey: boolean; // metadata only, not the character itself
}

export const App: React.FC = () => {
  const [content, setContent] = useState('');
  const [keystrokes, setKeystrokes] = useState<KeystrokeSample[]>([]);
  const lastEventTimeRef = useRef<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const recordKeystroke = (
    kind: KeystrokeEventType,
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    const nowPerf = performance.now();
    const last = lastEventTimeRef.current;
    const dt = last == null ? null : nowPerf - last;

    // Do NOT store event.key or event.code – we keep only timing + coarse type info
    const isCharKey =
      event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;

    const sample: KeystrokeSample = {
      t: Date.now(),
      dt,
      kind,
      isCharKey,
    };

    lastEventTimeRef.current = nowPerf;
    setKeystrokes((prev) => [...prev, sample]);
  };

  const handleCopy = async () => {
    if (!content.trim()) return;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(content);
      } else if (textareaRef.current) {
        textareaRef.current.select();
        document.execCommand('copy');
        textareaRef.current.setSelectionRange(content.length, content.length);
      }
    } catch {
      // ignore copy errors for now
    }
  };

  const handleSave = () => {
    if (!content.trim()) return;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    const now = new Date();
    const stamp = now
      .toISOString()
      .replace(/[:]/g, '')
      .replace(/[-]/g, '')
      .slice(0, 15);

    link.href = url;
    link.download = `vi-notes-session-${stamp}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const lastSample = keystrokes[keystrokes.length - 1] ?? null;

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="brand-row">
          <div className="brand-mark" aria-hidden="true" />
          <div className="brand-text">
            <h1 className="app-title">Vi-Notes</h1>
            <p className="app-subtitle">Keystroke-aware writing editor</p>
          </div>
        </div>
        <p className="app-tagline">
          We record timing between key presses and releases, never the characters
          themselves.
        </p>
      </header>

      <main className="editor-shell">
        <section className="editor-panel" aria-label="Writing editor">
          <header className="editor-header">
            <div>
              <h2 className="editor-title">Current draft</h2>
              <p className="editor-description">
                Type as you normally would. Timing samples are captured in the
                background to study writing behaviour later.
              </p>
            </div>
            <div className="editor-stats">
              <span className="editor-pill">
                Events: {keystrokes.length}
              </span>
              {lastSample && lastSample.dt != null && (
                <span className="editor-pill editor-pill-muted">
                  Δt: {lastSample.dt.toFixed(0)} ms
                </span>
              )}
            </div>
          </header>

          <div className="editor-actions">
            <button
              type="button"
              className="editor-button editor-button-secondary"
              onClick={handleCopy}
            >
              Copy text
            </button>
            <button
              type="button"
              className="editor-button editor-button-primary"
              onClick={handleSave}
            >
              Save as file
            </button>
          </div>

          <textarea
            className="editor-input"
            ref={textareaRef}
            spellCheck
            autoFocus
            placeholder="Start writing your content here..."
            value={content}
            onChange={(event) => setContent(event.target.value)}
            onKeyDown={(event) => recordKeystroke('down', event)}
            onKeyUp={(event) => recordKeystroke('up', event)}
          />
        </section>
      </main>
    </div>
  );
};
