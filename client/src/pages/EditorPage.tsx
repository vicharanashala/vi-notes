import React, { useState, useRef, useEffect } from 'react';
import { jsPDF } from 'jspdf'; // Correct import for jsPDF
import './EditorPage.css';

type EditorPageProps = {
  onSave: () => void;
  onCancel: () => void;
  selectedNote: {
    text: string;
    wpm: number;
    pauses: number;
    pastes: number;
    timestamp: string;
  } | null;
};

const EditorPage: React.FC<EditorPageProps> = ({ onSave, onCancel, selectedNote }) => {
  const [text, setText] = useState('');
  const [analysis, setAnalysis] = useState<{ wpm: number; pauses: number; pastes: number } | null>(null);
  const [isAnalyzed, setIsAnalyzed] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const startTimeRef = useRef<number | null>(null);
  const pauseCountRef = useRef(0);
  const pasteCountRef = useRef(0);

  useEffect(() => {
    if (selectedNote) {
      setText(selectedNote.text);
      setAnalysis({
        wpm: selectedNote.wpm,
        pauses: selectedNote.pauses,
        pastes: selectedNote.pastes,
      });
      setIsAnalyzed(true);
    } else {
      setText('');
      setAnalysis(null);
      setIsAnalyzed(false);
    }
  }, [selectedNote]);

  const saveNote = () => {
    if (!text.trim()) {
      alert('Note cannot be empty.');
      return;
    }

    if (startTimeRef.current === null) {
      alert('Start time is not set.');
      return;
    }

    const elapsedTime = (Date.now() - startTimeRef.current) / 60000; // in minutes
    const wordCount = text.trim().split(/\s+/).length;
    const wpm = Math.round(wordCount / elapsedTime);

    const newNote = {
      text,
      wpm: isNaN(wpm) ? 0 : wpm,
      pauses: pauseCountRef.current,
      pastes: pasteCountRef.current,
      timestamp: new Date().toLocaleString(),
    };

    const savedNotes = JSON.parse(localStorage.getItem('notes') || '[]');
    savedNotes.push(newNote);
    localStorage.setItem('notes', JSON.stringify(savedNotes));

    setSuccessMessage('Note saved successfully!');
    setTimeout(() => setSuccessMessage(''), 3000); // Clear message after 3 seconds
    onSave();
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!startTimeRef.current) {
      startTimeRef.current = Date.now();
    }
    setText(e.target.value);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    pasteCountRef.current += 1;
  };

  const handleAnalyze = () => {
    if (startTimeRef.current === null) {
      alert('Start time is not set.');
      return;
    }

    const startTime = startTimeRef.current; // Store in a local variable
    setIsLoading(true);
    setTimeout(() => {
      const elapsedTime = (Date.now() - startTime) / 60000; // Use the local variable
      const wordCount = text.trim().split(/\s+/).length;
      const wpm = Math.round(wordCount / elapsedTime);

      setAnalysis({
        wpm: isNaN(wpm) ? 0 : wpm,
        pauses: pauseCountRef.current,
        pastes: pasteCountRef.current,
      });
      setIsAnalyzed(true);
      setIsLoading(false);
    }, 1500); // Simulate 1.5 seconds of loading
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      pauseCountRef.current += 1;
    }
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Note Content', 10, 10);
    doc.setFontSize(12);
    doc.text(text, 10, 20);

    if (analysis) {
      doc.setFontSize(16);
      doc.text('Analysis Results', 10, 40);
      doc.setFontSize(12);
      doc.text(`Typing Speed: ${analysis.wpm} WPM`, 10, 50);
      doc.text(`Pause Count: ${analysis.pauses}`, 10, 60);
      doc.text(`Paste Count: ${analysis.pastes}`, 10, 70);
    }

    doc.save('note.pdf');
  };

  return (
    <div className="editor-page">
      <textarea
        value={text}
        onChange={handleTextChange}
        onPaste={handlePaste}
        onKeyDown={handleKeyDown}
        placeholder="Start writing your note..."
        className="editor-textarea"
      />
      <div className="editor-actions">
        <button onClick={saveNote} className="save-button">
          Save Note
        </button>
        <button onClick={onCancel} className="cancel-button">
          Cancel
        </button>
        <button onClick={handleAnalyze} className="analyze-button" disabled={isLoading}>
          {isLoading ? 'Analyzing...' : 'Analyze Writing'}
        </button>
        <button onClick={exportToPDF} className="export-button">
          Export as PDF
        </button>
      </div>
      {successMessage && <p className="success-message">{successMessage}</p>}
      {isAnalyzed && analysis && (
        <div className="analysis-results">
          <p>Typing Speed: {analysis.wpm} WPM</p>
          <p>Pause Count: {analysis.pauses}</p>
          <p>Paste Count: {analysis.pastes}</p>
        </div>
      )}
    </div>
  );
};

export default EditorPage;