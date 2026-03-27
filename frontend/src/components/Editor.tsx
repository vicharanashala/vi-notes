import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Save, LogOut, CheckCircle } from 'lucide-react';
import './Editor.css';

const Editor: React.FC = () => {
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Load initial session
    const fetchSession = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/notes/session', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setContent(data.content || '');
        }
      } catch (err) {
        console.error('Failed to load session');
      }
    };
    fetchSession();
  }, [token]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch('http://localhost:5000/api/notes/save', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ content })
      });
      if (response.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (err) {
      console.error('Failed to save session');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="editor-layout">
      <nav className="editor-nav glass">
        <div className="nav-brand">Vi-Notes</div>
        <div className="nav-actions">
          <button 
            className={`action-btn ${saved ? 'saved' : ''}`}
            onClick={handleSave}
            disabled={isSaving}
          >
            {saved ? <CheckCircle size={18} /> : <Save size={18} />}
            <span>{isSaving ? 'Saving...' : saved ? 'Saved' : 'Save Session'}</span>
          </button>
          <button className="action-btn logout" onClick={handleSignOut}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </nav>
      
      <main className="editor-container">
        <div className="editor-wrapper glass">
          <textarea
            ref={textareaRef}
            className="distraction-free-editor"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Start typing your genuine thoughts here..."
            autoFocus
          />
        </div>
      </main>
    </div>
  );
};

export default Editor;
