import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import SessionList from '../components/SessionList';
import apiService from '../services/api';
import { SessionData } from '../../../shared/types';
import '../styles/dashboard.css';

/**
 * Dashboard page showing all sessions and reports
 */
export const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      setIsLoading(true);
      const data = await apiService.getUserSessions();
      setSessions(data);
    } catch (error) {
      console.error('Failed to load sessions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewSession = () => {
    navigate('/editor');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleDeleteSession = async (sessionId: string) => {
    const shouldDelete = window.confirm('Delete this session? This action cannot be undone.');
    if (!shouldDelete) {
      return;
    }

    try {
      setDeletingSessionId(sessionId);
      await apiService.deleteSession(sessionId);
      setSessions((prev) => prev.filter((session) => session.sessionId !== sessionId));
    } catch (error) {
      console.error('Failed to delete session:', error);
      alert('Failed to delete session. Please try again.');
    } finally {
      setDeletingSessionId(null);
    }
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Vi-Notes Dashboard</h1>
          <p>Welcome back, {user?.name}!</p>
        </div>
        <div className="header-right">
          <button className="btn btn-primary" onClick={handleNewSession}>
            + New Session
          </button>
          <button className="btn btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="sessions-section">
          <h2>Your Sessions</h2>
          <SessionList
            sessions={sessions}
            isLoading={isLoading}
            onDeleteSession={handleDeleteSession}
            deletingSessionId={deletingSessionId}
          />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
