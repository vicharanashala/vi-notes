import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

interface Session {
  _id: string;
  content: string;
  createdAt: string;
  metadata: {
    wordCount: number;
  };
}

const SessionList: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await api.get('/sessions');
        setSessions(res.data);
      } catch (err) {
        console.error('Failed to fetch sessions', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSessions();
  }, []);

  return (
    <div className="editor-container">
      <header className="editor-header">
        <div className="logo" onClick={() => navigate('/editor')} style={{ cursor: 'pointer' }}>
          Vi-Notes
        </div>
        <div className="user-menu">
          <button onClick={() => navigate('/editor')} className="btn-secondary">Editor</button>
          <button onClick={() => navigate('/profile')} className="btn-secondary">Profile</button>
          <button onClick={logout} className="btn-secondary">Logout</button>
        </div>
      </header>

      <main className="editor-main" style={{ flexDirection: 'column', alignItems: 'center', overflowY: 'auto' }}>
        <div style={{ width: '100%', maxWidth: '800px' }}>
          <h1 style={{ marginBottom: '2rem', color: '#0c4a6e' }}>Your Writing Sessions</h1>
          
          {loading ? (
            <div className="loading-screen" style={{ height: '200px' }}>Loading your sessions...</div>
          ) : sessions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
              <p>You haven't saved any sessions yet.</p>
              <button 
                onClick={() => navigate('/editor')}
                style={{ marginTop: '1rem', color: '#0ea5e9', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
              >
                Start your first session
              </button>
            </div>
          ) : (
            <div className="sessions-grid" style={{ display: 'grid', gap: '1.5rem' }}>
              {sessions.map(session => (
                <div key={session._id} className="auth-card" style={{ maxWidth: 'none', padding: '1.5rem', cursor: 'default' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      {new Date(session.createdAt).toLocaleDateString()} at {new Date(session.createdAt).toLocaleTimeString()}
                    </span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#0ea5e9' }}>
                      {session.metadata.wordCount} words
                    </span>
                  </div>
                  <p style={{ 
                    fontSize: '0.95rem', 
                    color: '#334155', 
                    display: '-webkit-box', 
                    WebkitLineClamp: 3, 
                    WebkitBoxOrient: 'vertical', 
                    overflow: 'hidden',
                    lineHeight: '1.6' 
                  }}>
                    {session.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default SessionList;
