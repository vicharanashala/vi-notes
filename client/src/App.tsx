import React, { useState, useEffect } from 'react';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import EditorPage from './pages/EditorPage';
import './App.css';

const App: React.FC = () => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [currentPage, setCurrentPage] = useState<'login' | 'dashboard' | 'editor'>(
    user ? 'dashboard' : 'login'
  );
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [selectedNote, setSelectedNote] = useState<null | {
    text: string;
    wpm: number;
    pauses: number;
    pastes: number;
    timestamp: string;
  }>(null);

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleLogin = () => {
    setUser(JSON.parse(localStorage.getItem('user') || '{}'));
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setCurrentPage('login');
  };

  const handleNewNote = () => {
    setSelectedNote(null); // Clear selected note for new note
    setCurrentPage('editor');
  };

  const handleOpenNote = (note: {
    text: string;
    wpm: number;
    pauses: number;
    pastes: number;
    timestamp: string;
  }) => {
    setSelectedNote(note); // Set the selected note
    setCurrentPage('editor');
  };

  const handleSaveNote = () => {
    setCurrentPage('dashboard');
  };

  const handleCancelNote = () => {
    setCurrentPage('dashboard');
  };

  return (
    <div className="app">
      <div className="navbar">
        <span>Vi-Notes</span>
        <div className="navbar-actions">
          <button onClick={toggleTheme} className="theme-toggle-button">
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </button>
        </div>
      </div>
      {currentPage === 'login' && <LoginPage onLogin={handleLogin} />}
      {currentPage === 'dashboard' && (
        <DashboardPage
          onNewNote={handleNewNote}
          onOpenNote={handleOpenNote}
          onLogout={handleLogout}
        />
      )}
      {currentPage === 'editor' && (
        <EditorPage
          onSave={handleSaveNote}
          onCancel={handleCancelNote}
          selectedNote={selectedNote}
        />
      )}
    </div>
  );
};

export default App;