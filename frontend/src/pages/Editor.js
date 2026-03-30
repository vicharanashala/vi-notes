import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../services/api';
import '../styles/Editor.css';

function Editor({ user, onLogout }) {
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  const handleSaveSession = async () => {
    if (!title.trim() || !content.trim()) {
      alert('Please enter a title and some content!');
      return;
    }

    setIsSaving(true);
    try {
      await apiClient.post('/sessions/save', {
        title: title,
        content: content
      });
      alert('Session saved successfully!');
      setContent('');
      setTitle('');
    } catch (err) {
      alert('Failed to save session: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoutClick = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    onLogout();
    navigate('/login');
  };

  return (
    <div className="page-container">
      <div className="editor-header">
        <div>
          <h1>Vi-Notes Editor</h1>
          <p>Welcome, {user?.name}</p>
        </div>
        <div className="header-actions">
          <button onClick={() => navigate('/dashboard')} className="btn-secondary">
            View Sessions
          </button>
          <button onClick={handleLogoutClick} className="btn-danger">
            Logout
          </button>
        </div>
      </div>

      <div className="editor-container">
        <div className="editor-main">
          <div className="editor-form">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter session title..."
              className="editor-title-input"
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your content here..."
              className="editor-textarea"
            />
            <div className="editor-controls">
              <button
                onClick={handleSaveSession}
                disabled={isSaving}
                className="btn-primary"
              >
                {isSaving ? 'Saving...' : 'Save Session'}
              </button>
            </div>
          </div>
        </div>

        <div className="editor-info">
          <h3>About Vi-Notes</h3>
          <p>A simple writing platform to save your content securely.</p>
          <div className="word-count">
            <strong>Characters:</strong> {content.length}
          </div>
          <div className="word-count">
            <strong>Words:</strong> {content.trim().split(/\s+/).filter(w => w.length > 0).length}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Editor;
