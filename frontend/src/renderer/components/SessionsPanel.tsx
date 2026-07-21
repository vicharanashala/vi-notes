import React, { useState } from "react";
import type { WritingSessionDetail, WritingSessionSummary } from "../types/session";
import type { SessionReport } from "../types/report";

const formatTimestamp = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString();
};

type SessionsPanelProps = {
  sessions: WritingSessionSummary[];
  selectedSessionId: string | null;
  selectedSession: WritingSessionDetail | null;
  loading: boolean;
  detailLoading: boolean;
  error: string | null;
  onRefresh: () => void;
  onSelect: (id: string) => void;
  onOpen: (session: WritingSessionDetail) => void;
  onStartNew: () => void;
  onDelete: (id: string) => void;
  onGenerateReport: (id: string) => void;
  onCopyReport: () => void;
  onDownloadReport: () => void;
  selectedReport?: SessionReport | null;
  onUpdateLabel: (id: string, label: "human" | "ai" | "unknown") => void;
  onTrainModel: () => void;
  trainingLoading: boolean;
  trainingMetrics?: { version: string; metrics: any } | null;
};

const SessionsPanel = ({
  sessions,
  selectedSessionId,
  selectedSession,
  loading,
  detailLoading,
  error,
  onRefresh,
  onSelect,
  onOpen,
  onStartNew,
  onDelete,
  onGenerateReport,
  onCopyReport,
  onDownloadReport,
  selectedReport,
  onUpdateLabel,
  onTrainModel,
  trainingLoading,
  trainingMetrics
}: SessionsPanelProps) => {
  const [search, setSearch] = useState("");
  const history = selectedSession?.saveHistory?.slice(-6).reverse() ?? [];

  const filtered = sessions.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id: string) => {
    if (window.confirm("Delete this session? This cannot be undone.")) {
      onDelete(id);
    }
  };

  return (
    <div className="sessions">
      <section className="sessions__panel sessions__list">
        <header className="sessions__header">
          <div>
            <p className="sessions__eyebrow">My Sessions</p>
            <h2 className="sessions__title">Recent writing</h2>
          </div>
          <div className="sessions__actions">
            <button
              className="button button--ghost"
              type="button"
              onClick={onTrainModel}
              disabled={trainingLoading}
              title={
                trainingMetrics
                  ? `Active Version: ${trainingMetrics.version}\nSamples: ${trainingMetrics.metrics.samples}\nAccuracy: ${(trainingMetrics.metrics.trainAccuracy * 100).toFixed(1)}%`
                  : "Baseline pre-trained model active. Click to retrain with user-labeled sessions."
              }
            >
              {trainingLoading ? "Retraining..." : "Retrain ML"}
            </button>
            <button className="button button--ghost" type="button" onClick={onRefresh}>
              Refresh
            </button>
            <button className="button" type="button" onClick={onStartNew}>
              New session
            </button>
          </div>
        </header>
        <div className="sessions__search-wrap">
          <input
            className="sessions__search"
            type="search"
            placeholder="Search sessions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {loading ? <p className="sessions__empty">Loading sessions...</p> : null}
        {error ? <p className="sessions__error">{error}</p> : null}
        {!loading && filtered.length === 0 ? (
          <p className="sessions__empty">
            {search ? "No sessions match your search." : "No saved sessions yet."}
          </p>
        ) : null}
        <div className="sessions__list-body">
          {filtered.map((session) => (
            <button
              key={session.id}
              className={`sessions__item${
                selectedSessionId === session.id ? " is-active" : ""
              }`}
              type="button"
              onClick={() => onSelect(session.id)}
            >
              <div>
                <p className="sessions__item-title">{session.title}</p>
                <p className="sessions__item-meta">
                  {session.wordCount} words · Updated {formatTimestamp(session.updatedAt)}
                </p>
              </div>
              <span className="sessions__item-revisions">
                {session.revisionCount} revisions
              </span>
            </button>
          ))}
        </div>
      </section>
      <section className="sessions__panel sessions__detail">
        <header className="sessions__detail-header">
          <div>
            <p className="sessions__eyebrow">Session details</p>
            <h2 className="sessions__title">
              {selectedSession ? selectedSession.title : "Status history"}
            </h2>
          </div>
          {selectedSession ? (
            <div style={{ display: "flex", gap: 8 }}>
              <button className="button" type="button" onClick={() => onOpen(selectedSession)}>
                Open in editor
              </button>
              <button
                className="button button--ghost"
                type="button"
                onClick={() => onGenerateReport(selectedSession.id)}
              >
                Generate report
              </button>
              <button
                className="button button--danger"
                type="button"
                onClick={() => handleDelete(selectedSession.id)}
              >
                Delete
              </button>
            </div>
          ) : null}
        </header>
        {detailLoading ? <p className="sessions__empty">Loading session...</p> : null}
        {!detailLoading && !selectedSession ? (
          <p className="sessions__empty">Select a session to view details.</p>
        ) : null}
        {selectedSession ? (
          <div className="sessions__detail-body">
            <div className="sessions__meta">
              <div>
                <span className="sessions__meta-label">Created</span>
                <span>{formatTimestamp(selectedSession.createdAt)}</span>
              </div>
              <div>
                <span className="sessions__meta-label">Last saved</span>
                <span>{formatTimestamp(selectedSession.updatedAt)}</span>
              </div>
              <div>
                <span className="sessions__meta-label">Revisions</span>
                <span>{selectedSession.revisionCount}</span>
              </div>
              <div>
                <span className="sessions__meta-label">Word count</span>
                <span>{selectedSession.wordCount}</span>
              </div>
              <div>
                <span className="sessions__meta-label">Label (Training)</span>
                <select
                  value={selectedSession.label ?? "unknown"}
                  onChange={(e) => onUpdateLabel(selectedSession.id, e.target.value as any)}
                  style={{
                    background: "rgba(255, 255, 255, 0.08)",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    color: "var(--text)",
                    borderRadius: "4px",
                    padding: "2px 6px",
                    outline: "none",
                    fontFamily: "inherit",
                    fontSize: "0.85rem",
                    cursor: "pointer"
                  }}
                >
                  <option value="unknown" style={{ color: "#000" }}>Not set (Unknown)</option>
                  <option value="human" style={{ color: "#000" }}>Human Written</option>
                  <option value="ai" style={{ color: "#000" }}>AI Generated</option>
                </select>
              </div>
            </div>
            <div className="sessions__summary">
              <h3>Latest summaries</h3>
              <p>Keystrokes: {selectedSession.timingSummary.totalKeystrokes}</p>
              <p>Avg hold: {selectedSession.timingSummary.avgHoldMs ?? 0} ms</p>
              <p>Avg gap: {selectedSession.timingSummary.avgGapMs ?? 0} ms</p>
              <p>Pastes: {selectedSession.pasteSummary.totalEvents}</p>
              <p>Paste chars: {selectedSession.pasteSummary.totalChars}</p>
            </div>
            <div className="sessions__report" style={{ marginTop: 12 }}>
              <h3>Authenticity report</h3>
              {selectedReport ? (
                <div>
                  {selectedReport.mlPrediction ? (
                    <div>
                      <p>
                        <strong>Label:</strong> {selectedReport.mlPrediction.label} authenticity
                      </p>
                      <p>
                        <strong>Confidence:</strong> {selectedReport.mlPrediction.authenticityScore}%
                      </p>
                      <p>{selectedReport.mlPrediction.explanation}</p>
                      <p>
                        <strong>Recommendation:</strong> {selectedReport.mlPrediction.recommendation}
                      </p>
                      <p>
                        <strong>ML status:</strong> Ready
                      </p>
                      <p style={{ color: "var(--muted)", fontSize: "0.85rem", marginTop: 4 }}>
                        Model version: {selectedReport.mlPrediction.modelVersion}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p>
                        <strong>Label:</strong> {selectedReport.authenticity.label} authenticity (Rule-based)
                      </p>
                      <p>
                        <strong>Confidence:</strong> {selectedReport.authenticity.score}%
                      </p>
                      <p>{selectedReport.authenticity.explanation}</p>
                      <p>
                        <strong>Recommendation:</strong> {selectedReport.authenticity.recommendation}
                      </p>
                      <p>
                        <strong>ML status:</strong> Not active yet
                      </p>
                      <p style={{ color: "var(--muted)", fontSize: "0.85rem", marginTop: 4 }}>
                        {selectedReport.mlStatus.note}
                      </p>
                    </div>
                  )}
                  <div style={{ display: "flex", gap: 8, margin: "12px 0" }}>
                    <button className="button" type="button" onClick={onCopyReport}>
                      Copy report
                    </button>
                    <button className="button button--ghost" type="button" onClick={onDownloadReport}>
                      Download JSON
                    </button>
                  </div>
                  <div style={{ display: "grid", gap: 8 }}>
                    {selectedReport.breakdown.map((item) => (
                      <div
                        key={item.signal}
                        style={{ padding: 8, borderRadius: 8, background: "rgba(0,0,0,0.05)" }}
                      >
                        <strong>{item.signal}</strong> · weight {(item.weight * 100).toFixed(0)}% ·
                        score {Math.round(item.score * 100)}%
                        <div style={{ color: "var(--muted)", marginTop: 4 }}>{item.note}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="sessions__empty">No report generated yet.</p>
              )}
            </div>
            <div className="sessions__history">
              <h3>Save history</h3>
              {history.length === 0 ? (
                <p className="sessions__empty">No save history yet.</p>
              ) : (
                <ul>
                  {history.map((entry) => (
                    <li key={entry}>{formatTimestamp(entry)}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
};

export default SessionsPanel;
