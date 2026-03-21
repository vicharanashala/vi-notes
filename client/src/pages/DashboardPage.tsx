import React, { useEffect, useState } from 'react';
import './DashboardPage.css';

type DashboardPageProps = {
  onNewNote: () => void;
  onOpenNote: (note: Note) => void;
  onLogout: () => void;
};

type Note = {
  text: string;
  wpm: number;
  pauses: number;
  pastes: number;
  timestamp: string;
};

const DashboardPage: React.FC<DashboardPageProps> = ({ onNewNote, onOpenNote, onLogout }) => {
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    const savedNotes = JSON.parse(localStorage.getItem('notes') || '[]');
    setNotes(savedNotes);
  }, []);

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Welcome to Vi-Notes</h1>
        <div className="dashboard-actions">
          <button onClick={onNewNote} className="action-button">
            New Note
          </button>
          <button onClick={onLogout} className="action-button">
            Logout
          </button>
        </div>
      </div>
      <div className="notes-container">
        {notes.length > 0 ? (
          notes.map((note, index) => (
            <div
              key={index}
              className="note-card"
              onClick={() => onOpenNote(note)} // Pass the note to onOpenNote
            >
              <p className="note-date">{note.timestamp}</p>
              <p className="note-preview">{note.text.slice(0, 50)}...</p>
              <p className="note-wpm">Typing Speed: {note.wpm} WPM</p>
            </div>
          ))
        ) : (
          <p className="no-notes-message">No notes available. Start by creating a new note!</p>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;