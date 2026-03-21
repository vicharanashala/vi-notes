import React, { useState, useEffect, useRef } from 'react';
import './editor.css';

type Keystroke = {
  key: string;
  timestamp: number;
};

type AnalysisResult = {
  score: number;
  typingSpeed: number;
  pauses: number;
  isSuspicious: boolean;
};

type Session = {
  text: string;
  typingSpeed: number;
  pauses: number;
  score: number;
  date: string;
};

const Editor: React.FC = () => {
  const [text, setText] = useState<string>('');
  const [keystrokes, setKeystrokes] = useState<Keystroke[]>([]);
  const [typingSpeed, setTypingSpeed] = useState<number>(0);
  const [pauses, setPauses] = useState<number>(0);
  const [pasteDetected, setPasteDetected] = useState<boolean>(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [saveMessage, setSaveMessage] = useState<string>('');
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const lastKeyTimeRef = useRef<number | null>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const timestamp = Date.now();

    setKeystrokes((prev) => [...prev, { key: e.key, timestamp }]);

    if (lastKeyTimeRef.current) {
      const gap = timestamp - lastKeyTimeRef.current;
      if (gap > 500) {
        setPauses((prev) => prev + 1);
      }
    }

    lastKeyTimeRef.current = timestamp;
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pastedText = e.clipboardData.getData('text');

    if (pastedText.length > 20) {
      setPasteDetected(true);
    }
  };

  const analyzeData = async () => {
    setIsLoading(true); // Show spinner
    try {
      const response = await fetch('http://localhost:5000/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keystrokes, text }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze data');
      }

      const result: AnalysisResult = await response.json();
      setAnalysis(result);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setTimeout(() => setIsLoading(false), 1000); // Hide spinner after 1 second
    }
  };

  const saveSession = () => {
    if (!analysis) {
      alert('Please analyze your writing before saving.');
      return;
    }

    const sessionData: Session = {
      text,
      typingSpeed,
      pauses,
      score: analysis.score,
      date: new Date().toLocaleString(),
    };

    const savedSessions = JSON.parse(localStorage.getItem('writingSessions') || '[]');
    savedSessions.push(sessionData);
    localStorage.setItem('writingSessions', JSON.stringify(savedSessions));
    setSessions(savedSessions);

    setSaveMessage('Session saved successfully!');

    setTimeout(() => {
      setSaveMessage('');
    }, 3000);
  };

  useEffect(() => {
    if (keystrokes.length < 2) return;

    const words = text.trim().split(/\s+/).filter(Boolean).length;

    const timeDiff =
      (keystrokes[keystrokes.length - 1].timestamp -
        keystrokes[0].timestamp) /
      60000;

    if (timeDiff > 0) {
      setTypingSpeed(Math.round(words / timeDiff));
    }
  }, [text, keystrokes]);

  useEffect(() => {
    const savedSessions = JSON.parse(localStorage.getItem('writingSessions') || '[]');
    setSessions(savedSessions);
  }, []);

  return (
    <div className="editor-card">
      <h2 className="editor-title">Write Your Content</h2>
      <textarea
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        placeholder="Start typing your content here..."
        rows={10}
        className="editor-textarea"
      />
      <div className="character-count">Character Count: {text.length}</div>
      <button
        onClick={analyzeData}
        className="analyze-button"
        disabled={!text.trim() || isLoading}
      >
        {isLoading ? 'Analyzing...' : 'Analyze Writing'}
      </button>
      <button
        onClick={saveSession}
        className="save-button"
        disabled={!analysis || isLoading}
      >
        Save Session
      </button>
      {isLoading && <div className="spinner"></div>}
      {saveMessage && <div className="save-message">{saveMessage}</div>}
      <div className="editor-stats">
        <div>Typing Speed: {typingSpeed} WPM</div>
        <div>Pauses: {pauses}</div>
        <div>
          Paste Detected: {pasteDetected ? '⚠️ Yes (Suspicious)' : 'No'}
        </div>
      </div>
      {analysis && !isLoading && (
        <div className="analysis-result">
          <h3>Analysis Result:</h3>
          <div>Authenticity Score: {analysis.score}</div>
          <div>Typing Speed: {analysis.typingSpeed} WPM</div>
          <div>Pauses: {analysis.pauses}</div>
          <div>
            Suspicious: {analysis.isSuspicious ? '⚠️ Yes' : 'No'}
          </div>
        </div>
      )}
      <div className="previous-sessions">
        <h3>Previous Sessions</h3>
        {sessions.length > 0 ? (
          sessions.map((session, index) => (
            <div key={index} className="session-card">
              <div>Date: {session.date}</div>
              <div>Score: {session.score}</div>
              <div>Typing Speed: {session.typingSpeed} WPM</div>
            </div>
          ))
        ) : (
          <div>No previous sessions found.</div>
        )}
      </div>
    </div>
  );
};

export default Editor;