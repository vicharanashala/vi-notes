import React from 'react';
import './AnalyticsSidebar.css';

const AnalyticsSidebar = ({ stats, events, onSave, saving, savedAt }) => {
  const { totalKeystrokes, deletions, bursts, avgPause, authenticityScore, recentGaps } = stats;

  const scoreColor =
    authenticityScore === null ? 'var(--muted)' :
    authenticityScore >= 75   ? 'var(--green)'  :
    authenticityScore >= 50   ? 'var(--amber)'  : 'var(--red)';

  const scoreLabel =
    authenticityScore === null ? 'Waiting for input'    :
    authenticityScore >= 80   ? 'Strong human signals'  :
    authenticityScore >= 60   ? 'Moderate confidence'   : 'Low confidence';

  const maxGap = 1200;

  return (
    <aside className="sidebar">

      <div className="sidebar-section">
        <p className="sidebar-section-title">Authenticity score</p>
        <div className="score-meter">
          <div className="score-num" style={{ color: scoreColor }}>
            {authenticityScore !== null ? `${authenticityScore}%` : '—'}
          </div>
          <div className="score-label">{scoreLabel}</div>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{
                width: authenticityScore !== null ? `${authenticityScore}%` : '0%',
                background: scoreColor,
              }}
            />
          </div>
        </div>
      </div>

      <hr className="sidebar-divider" />

      <div className="sidebar-section">
        <p className="sidebar-section-title">Typing rhythm</p>
        <div className="rhythm-bars">
          {Array.from({ length: 12 }).map((_, i) => {
            const gap = recentGaps[i] || 0;
            const pct = Math.min(gap / maxGap, 1);
            const h = Math.max(2, Math.round(pct * 30));
            const isActive = i === recentGaps.length - 1;
            return (
              <div
                key={i}
                className={`rbar ${isActive ? 'rbar-active' : ''}`}
                style={{ height: `${h}px` }}
              />
            );
          })}
        </div>
      </div>

      <hr className="sidebar-divider" />

      <div className="sidebar-section">
        <p className="sidebar-section-title">Session stats</p>
        <div className="stat-row"><span>Keystrokes</span><span className="stat-val">{totalKeystrokes}</span></div>
        <div className="stat-row"><span>Deletions</span><span className="stat-val">{deletions}</span></div>
        <div className="stat-row"><span>Avg pause (ms)</span><span className="stat-val">{avgPause !== null ? avgPause : '—'}</span></div>
        <div className="stat-row"><span>Bursts</span><span className="stat-val">{bursts}</span></div>
      </div>

      <hr className="sidebar-divider" />

      <div className="sidebar-section">
        <p className="sidebar-section-title">Live events</p>
        <div className="event-log">
          {events.length === 0 && <p className="event-log-empty">No events yet</p>}
          {events.map((ev) => (
            <div key={ev.id} className={`log-entry log-${ev.type}`}>
              <span className="log-time">{ev.time}</span>
              <span>{ev.msg}</span>
            </div>
          ))}
        </div>
      </div>

      <hr className="sidebar-divider" />

      <div className="sidebar-section">
        <button className="save-btn" onClick={onSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save session'}
        </button>
        {savedAt && <p className="save-notice">Saved at {savedAt}</p>}
      </div>

    </aside>
  );
};

export default AnalyticsSidebar;