import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

interface Keystroke {
  timestamp: number;
  type: string;
  delay: number;
}

const Editor: React.FC = () => {
  const [text, setText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const startTimeRef = useRef<number>(Date.now());
  const keystrokesRef = useRef<Keystroke[]>([]);
  const lastKeyTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    startTimeRef.current = Date.now();
    lastKeyTimeRef.current = Date.now();
  }, []);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const now = Date.now();
    const delay = now - lastKeyTimeRef.current;
    
    keystrokesRef.current.push({
      timestamp: now,
      type: 'keydown',
      delay: delay
    });

    lastKeyTimeRef.current = now;
    setText(e.target.value);
  };

  const handleSave = async () => {
    if (!text.trim()) return;
    
    setIsSaving(true);
    setSaveMessage('');
    
    const wordCount = text.split(/\s+/).filter(word => word.length > 0).length;
    
    const sessionData = {
      content: text,
      metadata: {
        startTime: new Date(startTimeRef.current),
        endTime: new Date(),
        wordCount,
        keystrokes: keystrokesRef.current
      }
    };

    try {
      await api.post('/sessions', sessionData);
      setSaveMessage('Session saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (err: any) {
      console.error('Save failed:', err);
      setSaveMessage('Failed to save session.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="editor-container">
      <header className="editor-header">
        <div className="logo" onClick={() => navigate('/editor')} style={{ cursor: 'pointer' }}>
          Vi-Notes
        </div>
        <div className="user-menu">
          <button onClick={() => navigate('/sessions')} className="btn-secondary">My Sessions</button>
          <button onClick={() => navigate('/profile')} className="btn-secondary">Profile</button>
          <span className="user-email">{user?.name || user?.email}</span>
          <button onClick={logout} className="btn-secondary">Logout</button>
        </div>
      </header>
      
      <main className="editor-main">
        <div className="editor-wrapper" style={{ width: '100%', maxWidth: '800px', display: 'flex', flexDirection: 'column' }}>
          {saveMessage && (
            <div className={`save-status ${saveMessage.includes('failed') ? 'error' : 'success'}`}
                 style={{ 
                   padding: '0.5rem', 
                   marginBottom: '1rem', 
                   borderRadius: '0.5rem',
                   fontSize: '0.875rem',
                   textAlign: 'center',
                   background: saveMessage.includes('failed') ? '#fef2f2' : '#f0fdf4',
                   color: saveMessage.includes('failed') ? '#ef4444' : '#10b981',
                   border: `1px solid ${saveMessage.includes('failed') ? '#fee2e2' : '#dcfce7'}`
                 }}>
              {saveMessage}
            </div>
          )}
          <textarea
            className="writing-area"
            placeholder="Start writing freely. Vi-Notes is monitoring your flow..."
            value={text}
            onChange={handleTextChange}
            spellCheck={false}
            autoFocus
            style={{ flex: 1 }}
          />
          <div className="editor-actions" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button 
              className="btn-primary" 
              onClick={handleSave} 
              disabled={isSaving || !text.trim()}
              style={{ width: 'auto', padding: '0.6rem 2rem' }}
            >
              {isSaving ? 'Saving...' : 'Save Session'}
            </button>
          </div>
        </div>
      </main>
      
      <footer className="editor-footer">
        <div className="stats">
          <span>{text.length} characters</span>
          <span>{text.split(/\s+/).filter(word => word.length > 0).length} words</span>
        </div>
        <div className="status">
          <span className="indicator pulse"></span> Monitoring Active
        </div>
      </footer>
    </div>
  );
};

export default Editor;
