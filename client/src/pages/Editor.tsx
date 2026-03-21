import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

interface PasteEvent {
  timestamp: number;
  pastedLength: number;
}

const Editor: React.FC = () => {
  const [content, setContent] = useState('');
  const [pasteEvents, setPasteEvents] = useState<PasteEvent[]>([]);
  const auth = useContext(AuthContext);
  const [message, setMessage] = useState('');

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pastedText = e.clipboardData.getData('text');
    if (pastedText) {
      setPasteEvents(prev => [
        ...prev,
        { timestamp: Date.now(), pastedLength: pastedText.length }
      ]);
    }
  };

  const handleSave = async () => {
    try {
      await axios.post('http://localhost:5000/api/sessions', {
        content,
        pasteEvents
      }, {
        headers: { Authorization: `Bearer ${auth?.token}` }
      });
      setMessage('Session saved successfully!');
      setTimeout(() => setMessage(''), 3000);
      // Reset for next session
      setContent('');
      setPasteEvents([]);
    } catch {
      setMessage('Failed to save session');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="editor-container">
      <header className="editor-header glass-panel">
        <h2 className="gradient-text">Vi-Notes Studio</h2>
        <div className="editor-actions">
          <button onClick={handleSave} className="btn-primary ripple">Save Session</button>
          <button onClick={() => auth?.logout()} className="btn-secondary">Logout</button>
        </div>
      </header>
      
      {message && <div className="toast-message slide-in">{message}</div>}
      
      <div className="editor-workspace glass-panel">
        <textarea
          className="main-editor custom-scrollbar"
          placeholder="Start typing your brilliant thoughts here... (Distraction-free mode active)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onPaste={handlePaste}
          autoFocus
        />
        <div className="editor-footer">
          <div className="stats">
            <span>{content.length} characters</span>
            {pasteEvents.length > 0 && (
              <span className="badge-warning">
                {pasteEvents.length} paste event(s) detected
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Editor;
