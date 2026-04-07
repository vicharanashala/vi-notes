import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = ({ user, onLogout }) => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/sessions', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSessions(data.sessions);
      }
    } catch (error) {
      console.error('Failed to fetch sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const createNewSession = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: `Session ${sessions.length + 1}`
        })
      });

      if (response.ok) {
        const data = await response.json();
        navigate(`/writer/${data.session._id}`);
      }
    } catch (error) {
      console.error('Failed to create session:', error);
    }
  };

  const openSession = (sessionId) => {
    navigate(`/writer/${sessionId}`);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return <div>Loading sessions...</div>;
  }

  return (
    <div className="writer-container">
      <div className="writer-header">
        <h1>Vi-Notes Dashboard</h1>
        <div>
          <span>Welcome, {user.email}</span>
          <button 
            onClick={onLogout} 
            className="btn btn-secondary" 
            style={{ marginLeft: '10px' }}
          >
            Logout
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <button onClick={createNewSession} className="btn">
          Start New Writing Session
        </button>
      </div>

      <h2>Your Writing Sessions</h2>
      {sessions.length === 0 ? (
        <p>No writing sessions yet. Start your first session!</p>
      ) : (
        <div className="session-list">
          {sessions.map(session => (
            <div 
              key={session._id} 
              className="session-item"
              onClick={() => openSession(session._id)}
            >
              <h3>{session.title}</h3>
              <p>Last updated: {formatDate(session.updatedAt)}</p>
              <small>Content length: {session.content ? session.content.length : 0} characters</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;