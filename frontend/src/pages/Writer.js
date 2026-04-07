import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const Writer = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('Untitled Session');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadSession = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/sessions/${sessionId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setTitle(data.session.title || 'Untitled Session');
        setContent(data.session.content || '');
      }
    } catch (error) {
      console.error('Failed to load session:', error);
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  const saveSession = useCallback(async () => {
    if (!content.trim()) return;

    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const method = sessionId ? 'PUT' : 'POST';
      const url = sessionId ? `/api/sessions/${sessionId}` : '/api/sessions';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title, content })
      });

      if (response.ok) {
        const data = await response.json();
        if (!sessionId) {
          navigate(`/writer/${data.session._id}`, { replace: true });
        }
      }
    } catch (error) {
      console.error('Failed to save session:', error);
    } finally {
      setSaving(false);
    }
  }, [content, title, sessionId, navigate]);

  useEffect(() => {
    if (sessionId) {
      loadSession();
    } else {
      setLoading(false);
    }
  }, [sessionId, loadSession]);

  if (loading) {
    return <div>Loading writer...</div>;
  }

  return (
    <div className="writer-container">
      <div className="writer-header">
        <h1>Vi-Notes Writer</h1>
        <div>
          <button onClick={saveSession} className="btn btn-secondary" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button 
            onClick={() => navigate('/dashboard')} 
            className="btn btn-secondary" 
            style={{ marginLeft: '10px' }}
          >
            Back to Dashboard
          </button>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="title">Session Title</label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="session-title-input"
          placeholder="Enter session title"
        />
      </div>

      <textarea
        className="writer-textarea"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Start writing... Your session will be saved to your account."
      />

    </div>
  );
};

export default Writer;