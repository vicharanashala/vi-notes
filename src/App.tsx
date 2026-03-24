import React, { useRef, useState } from 'react';

export const App: React.FC = () => {
  const [content, setContent] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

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
      // Silent failure; no UI message yet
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

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="brand-row">
          <div className="brand-mark" aria-hidden="true" />
          <div className="brand-text">
            <h1 className="app-title">Vi‑Notes</h1>
            <p className="app-subtitle">A calm space for honest writing</p>
          </div>
        </div>
        <p className="app-tagline">
          Type the way you naturally would. Vi‑Notes focuses on your writing flow so you can stay focused on your ideas.
        </p>
      </header>

      <main className="editor-shell">
        <section className="editor-panel" aria-label="Writing editor">
          <header className="editor-header">
            <div>
              <h2 className="editor-title">Current draft</h2>
              <p className="editor-description">
                Use this page like a regular notes app. We&apos;ll take care of the background details.
              </p>
            </div>
            <span className="editor-pill">Live session</span>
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
          ></textarea>
        </section>
      </main>
    </div>
  );
};
