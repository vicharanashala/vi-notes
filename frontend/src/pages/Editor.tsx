import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Editor() {
  const [content, setContent] = useState('');
  const [email, setEmail] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const userEmail = localStorage.getItem('email');
    if (userEmail) {
      setEmail(userEmail);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    localStorage.removeItem('userId');
    navigate('/login');
  };

  const handleSaveSession = async () => {
    if (!content.trim()) return alert('Session is empty!');
    setIsSaving(true);
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      
      const response = await fetch('http://localhost:5000/api/session/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ userId, content })
      });
      
      if (response.ok) {
        alert('Session saved successfully!');
      } else {
        alert('Failed to save session');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving session');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="editor-layout">
      <header className="editor-header">
        <div className="logo">
          <div className="logo-icon"></div>
          Vi-Notes
        </div>
        <div className="user-menu">
          <span className="user-email">{email}</span>
          <button onClick={handleSaveSession} className="btn" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Session'}
          </button>
          <button onClick={handleLogout} className="btn-outline">Sign Out</button>
        </div>
      </header>
      
      <main className="editor-main">
        <div className="editor-container">
          <textarea 
            className="editor-textarea"
            placeholder="Start typing your thoughts here... Authenticity analysis runs silently in the background."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            spellCheck="false"
          />
        </div>
      </main>
    </div>
  );
}
