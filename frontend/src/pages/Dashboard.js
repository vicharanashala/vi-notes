import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../services/api';
import '../styles/Dashboard.css';

function Dashboard({ user, onLogout }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const response = await apiClient.get(`/sessions/user/${user._id}`);
        setSessions(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch sessions');
        setLoading(false);
      }
    };
    
    fetchSessions();
  }, [user._id]);

  const handleDeleteSession = async (sessionId) => {
    if (window.confirm('Are you sure you want to delete this session?')) {
      try {
        await apiClient.delete(`/sessions/${sessionId}`);
        setSessions(sessions.filter(s => s._id !== sessionId));
        alert('Session deleted successfully!');
      } catch (err) {
        alert('Failed to delete session');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    onLogout();
    navigate('/login');
  };

  return (
    <div className="page-container">
      <div className="dashboard-header">
        <div>
          <h1>Your Writing Sessions</h1>
          <p>Welcome back, {user?.name}</p>
        </div>
        <div className="header-actions">
          <button onClick={() => navigate('/editor')} className="btn-primary">
            New Session
          </button>
          <button onClick={handleLogout} className="btn-danger">
            Logout
          </button>
        </div>
      </div>

      <div className="dashboard-content">
        {loading && <p className="loading">Loading your sessions...</p>}
        {error && <p className="error">{error}</p>}
        {!loading && sessions.length === 0 && (
          <div className="empty-state">
            <p>No sessions yet. Start writing to create your first session!</p>
          </div>
        )}
        {!loading && sessions.length > 0 && (
          <div className="sessions-grid">
            {sessions.map(session => (
              <div key={session._id} className="session-card">
                <h3>{session.title}</h3>
                <div className="session-info">
                  <p><strong>Created:</strong> {new Date(session.createdAt).toLocaleString()}</p>
                  <p><strong>Content:</strong> {session.content?.substring(0, 100)}...</p>
                  <p><strong>Length:</strong> {session.content?.length || 0} characters</p>
                </div>
                <div className="session-actions">
                  <button 
                    onClick={() => handleDeleteSession(session._id)}
                    className="btn-danger-small"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
