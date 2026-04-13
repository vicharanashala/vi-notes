import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { sessionAPI } from '../../api';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const { data } = await sessionAPI.getAll();
        setSessions(data.sessions);
      } catch (err) {
        setError('Failed to load sessions.');
      } finally {
        setLoading(false);
      }
    };
    fetchSessions();
  }, []);

  const handleNewSession = () => {
    navigate('/editor');
  };

  const handleOpenSession = (sessionId) => {
    navigate('/editor/' + sessionId);
  };

  const handleDelete = async (e, sessionId) => {
    e.stopPropagation();
    if (!window.confirm('Delete this session?')) return;
    setDeleting(sessionId);
    try {
      await sessionAPI.delete(sessionId);
      setSessions((prev) => prev.filter((s) => s.sessionId !== sessionId));
    } catch (err) {
      alert('Failed to delete session.');
    } finally {
      setDeleting(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return (
      d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ' · ' +
      d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
    );
  };

  

  return (
    <div className="dash-page">

      {/* Top bar */}
      <header className="dash-topbar">
        <div className="dash-topbar-left">
          <div className="dash-logo">Vi-<em>Notes</em></div>
        </div>
        <div className="dash-topbar-right">
          <span className="dash-user">{user && user.email}</span>
          <button className="dash-new-btn" onClick={handleNewSession}>+ New session</button>
          <button className="dash-logout-btn" onClick={handleLogout}>Sign out</button>
        </div>
      </header>

      {/* Main */}
      <main className="dash-main">
        <div className="dash-header">
          <h1 className="dash-title">Your sessions</h1>
          <p className="dash-subtitle">
            {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'} saved
          </p>
        </div>

        {loading && (
          <div className="dash-loading">
            <span className="dash-loading-dot"></span>Loading sessions...
          </div>
        )}

        {error && <p className="dash-error">{error}</p>}

        {!loading && !error && sessions.length === 0 && (
          <div className="dash-empty">
            <div className="dash-empty-icon">Vi</div>
            <p className="dash-empty-title">No sessions yet</p>
            <p className="dash-empty-sub">Start writing and save your first session.</p>
            <button className="dash-empty-btn" onClick={handleNewSession}>Start writing</button>
          </div>
        )}

        {!loading && sessions.length > 0 && (
          <div className="dash-grid">
            {sessions.map((session) => {

              return (
                <div
                  key={session.sessionId}
                  className="dash-card"
                  onClick={() => handleOpenSession(session.sessionId)}
                >
                  <div className="dash-card-header">
                    <span className="dash-card-id">{session.sessionId}</span>
                    <button
                      className="dash-card-delete"
                      onClick={(e) => handleDelete(e, session.sessionId)}
                      disabled={deleting === session.sessionId}
                      title="Delete session"
                    >
                      {deleting === session.sessionId ? '...' : '✕'}
                    </button>
                  </div>

                  <h2 className="dash-card-title">
                    {session.title || 'Untitled document'}
                  </h2>

                  

                  <div className="dash-card-stats">
                    <div className="dash-card-stat">
                      <span className="dash-card-stat-val">{session.wordCount || 0}</span>
                      <span className="dash-card-stat-key">words</span>
                    </div>
                    <div className="dash-card-stat">
                      <span className="dash-card-stat-val">{session.totalKeystrokes || 0}</span>
                      <span className="dash-card-stat-key">keystrokes</span>
                    </div>
                    <div className="dash-card-stat">
                      <span className="dash-card-stat-val">{session.deletions || 0}</span>
                      <span className="dash-card-stat-key">deletions</span>
                    </div>
                  </div>

                  <div className="dash-card-footer">
                    <span className="dash-card-date">{formatDate(session.savedAt)}</span>
                    <span className="dash-card-open">Open →</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;