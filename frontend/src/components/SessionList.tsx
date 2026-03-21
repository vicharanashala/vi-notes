import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SessionData } from '../../../shared/types';
import '../styles/session-list.css';

interface SessionListProps {
  sessions: SessionData[];
  isLoading: boolean;
  onDeleteSession: (sessionId: string) => void;
  deletingSessionId: string | null;
}

/**
 * Session history display
 */
export const SessionList: React.FC<SessionListProps> = ({
  sessions,
  isLoading,
  onDeleteSession,
  deletingSessionId,
}) => {
  const navigate = useNavigate();

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return <div className="session-list loading">Loading sessions...</div>;
  }

  if (sessions.length === 0) {
    return (
      <div className="session-list empty">
        <p>No sessions yet. Start typing to create your first session!</p>
      </div>
    );
  }

  return (
    <div className="session-list">
      {sessions.map((session) => {
        const startTime = session.startTime ? new Date(session.startTime) : new Date();
        const wordCount = session.content ? session.content.split(/\s+/).filter((w: string) => w.length > 0).length : 0;
        const keystrokeCount = session.typingStats?.totalKeystrokes || 0;
        const score = session.authenticityScore || 0;
        
        return (
          <div
            key={session.sessionId}
            className="session-item"
            onClick={() => navigate(`/report/${session.sessionId}`)}
          >
            <div className="session-main">
              <div className="session-date">
                <strong>{formatDate(startTime)}</strong>
                <span className="session-time">{formatTime(startTime)}</span>
              </div>
              <div className="session-stats">
                <span>⌨️ {keystrokeCount} keystrokes</span>
                <span>📝 {wordCount} words</span>
              </div>
            </div>
            <div className="session-score">
              {score !== 0 && (
                <div className="score-badge" style={{
                  backgroundColor: score >= 70 ? '#10b981' : score >= 50 ? '#3b82f6' : '#ef4444',
                }}>
                  {score}
                </div>
              )}
              <button
                className="session-delete-btn"
                onClick={(event) => {
                  event.stopPropagation();
                  onDeleteSession(session.sessionId);
                }}
                disabled={deletingSessionId === session.sessionId}
              >
                {deletingSessionId === session.sessionId ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SessionList;
