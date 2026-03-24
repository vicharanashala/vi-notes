import { formatTime, groupTypingEvents, getScoreColor, getScoreDesc } from "./utils.js";

function TimingBadge({ avgGap, maxGap }) {
  if (!avgGap) return null;
  if (maxGap > 2000) return <span style={{ color: "var(--warn)", marginLeft: 8 }}>· {(maxGap / 1000).toFixed(1)}s pause</span>;
  if (avgGap > 300) return <span style={{ color: "#ffd84a", marginLeft: 8 }}>· avg {Math.round(avgGap)}ms</span>;
  return <span style={{ color: "var(--text-muted)", marginLeft: 8 }}>· avg {Math.round(avgGap)}ms</span>;
}

function EventItem({ evt }) {
  return (
    <div className={`vi-event-item ${evt.type}`}>
      <div className="vi-event-top">
        <span className={`vi-event-badge ${evt.type}`}>
          {evt.type === "paste" ? "⚠ PASTE" : "↩ TYPE"}
        </span>
        <span className="vi-event-time">{formatTime(evt.ts)}</span>
      </div>
      <div className="vi-event-detail">
        {evt.type === "paste" ? (
          <><strong>{evt.charCount}</strong> chars · <strong>{evt.wordCount}</strong> words</>
        ) : (
          <>
            <strong>{evt.count}</strong> keystroke{evt.count !== 1 ? "s" : ""}
            <TimingBadge avgGap={evt.avgGap} maxGap={evt.maxGap} />
          </>
        )}
      </div>
    </div>
  );
}

export default function CaptureLog({ events, humanScore }) {
  const grouped = groupTypingEvents(events);
  const color = getScoreColor(humanScore);

  return (
    <aside className="vi-sidebar">
      <div className="vi-sidebar-header">
        Capture Log
        <span className="vi-event-count">{grouped.length}</span>
      </div>

      <div className="vi-events-list">
        {grouped.length === 0 ? (
          <div className="vi-empty">
            <div className="vi-empty-icon">◈</div>
            <div className="vi-empty-text">Start typing to capture<br />behavioral signals.</div>
          </div>
        ) : (
          grouped.map(evt => <EventItem key={evt.id} evt={evt} />)
        )}
      </div>

      <div className="vi-score-section">
        <div className="vi-score-label">// authenticity score</div>
        <div className="vi-score-bar-track">
          <div className="vi-score-bar-fill" style={{ width: `${humanScore}%`, background: color }} />
        </div>
        <div className="vi-score-row">
          <div className="vi-score-pct" style={{ color }}>{humanScore}%</div>
          <div className="vi-score-desc">{getScoreDesc(humanScore)}</div>
        </div>
      </div>
    </aside>
  );
}