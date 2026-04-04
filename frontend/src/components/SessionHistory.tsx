import { useState } from "react";
import { deleteAllWritingSessions, deleteWritingSession } from "../api/sessions";
import { useToast } from "../hooks/useToast";
import { SessionRecord } from "../types";

interface SessionHistoryProps {
  sessions: SessionRecord[];
  loading: boolean;
  onSessionDeleted: () => Promise<void>;
}

function getScoreColor(score: number): string {
  if (score >= 80) {
    return "score-human";
  } else if (score >= 50) {
    return "score-suspicious";
  }
  return "score-ai";
}

export function SessionHistory({ sessions, loading, onSessionDeleted }: SessionHistoryProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);
  const { addToast } = useToast();

  async function handleDeleteSession(id: string) {
    setDeletingId(id);
    try {
      await deleteWritingSession(id);
      addToast("Session deleted successfully", "success");
      await onSessionDeleted();
    } catch {
      addToast("Failed to delete session", "error");
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  }

  async function handleDeleteAllSessions() {
    setIsDeletingAll(true);
    try {
      await deleteAllWritingSessions();
      addToast("All sessions deleted successfully", "success");
      await onSessionDeleted();
      setShowDeleteAllConfirm(false);
    } catch {
      addToast("Failed to delete sessions", "error");
    } finally {
      setIsDeletingAll(false);
    }
  }

  return (
    <>
      <section className="panel">
        <div className="session-header">
          <div>
            <h2>Previous Sessions</h2>
            <p className="subtle-text">{sessions.length} session{sessions.length !== 1 ? "s" : ""} saved</p>
          </div>
          {sessions.length > 0 && (
            <button
              className="btn-danger btn-small"
              onClick={() => setShowDeleteAllConfirm(true)}
              disabled={isDeletingAll}
            >
              Clear All
            </button>
          )}
        </div>

        {loading && <p className="status-text">Loading sessions...</p>}
        {!loading && sessions.length === 0 && <p className="status-text">No sessions saved yet.</p>}

        <div className="session-list">
          {sessions.map((session) => (
            <article key={session._id} className="session-card">
              <div className="session-card-header">
                <div className="score-badge-container">
                  <div className={`score-badge ${getScoreColor(session.analysis.score)}`}>
                    <span className="score-number">{session.analysis.score}</span>
                    <span className="score-label">{session.analysis.classification}</span>
                  </div>
                </div>
                <div className="session-actions">
                  {confirmDeleteId === session._id ? (
                    <div className="delete-confirm">
                      <button
                        className="btn-danger btn-xs"
                        onClick={() => handleDeleteSession(session._id)}
                        disabled={deletingId === session._id}
                      >
                        {deletingId === session._id ? "Deleting..." : "Confirm"}
                      </button>
                      <button
                        className="btn-secondary btn-xs"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={deletingId === session._id}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      className="btn-danger btn-xs"
                      onClick={() => setConfirmDeleteId(session._id)}
                      title="Delete this session"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>

              <p className="session-timestamp">{new Date(session.createdAt).toLocaleString()}</p>

              <div className="session-metrics">
                <div className="metric-item">
                  <span className="metric-label">Typing speed:</span>
                  <span className="metric-value">{session.summary.charsPerMinute.toFixed(1)} chars/min</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Hold time (avg):</span>
                  <span className="metric-value">{session.summary.avgHoldMs.toFixed(0)}ms</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Pastes:</span>
                  <span className="metric-value">
                    {session.pasteEvents.length} ({session.pasteEvents.reduce((sum, e) => sum + e.length, 0)} chars)
                  </span>
                </div>
              </div>

              {session.analysis.reasons.length > 0 && (
                <div className="reasons-container">
                  <p className="reasons-label">Scoring factors:</p>
                  <ul className="reasons-list">
                    {session.analysis.reasons.map((reason, idx) => (
                      <li key={idx} className="reason-item">{reason}</li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="preview-text">{session.text.slice(0, 140)}{session.text.length > 140 ? "..." : ""}</p>
            </article>
          ))}
        </div>
      </section>

      {showDeleteAllConfirm && (
        <div className="modal-overlay" onClick={() => setShowDeleteAllConfirm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Delete All Sessions?</h3>
            <p>This action cannot be undone. All {sessions.length} session{sessions.length !== 1 ? "s" : ""} will be permanently deleted.</p>
            <div className="modal-actions">
              <button className="btn-danger" onClick={handleDeleteAllSessions} disabled={isDeletingAll}>
                {isDeletingAll ? "Deleting..." : "Delete All"}
              </button>
              <button className="btn-secondary" onClick={() => setShowDeleteAllConfirm(false)} disabled={isDeletingAll}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
