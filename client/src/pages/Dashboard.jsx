import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="db-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=DM+Mono:wght@300;400&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .db-root {
          min-height: 100vh;
          background: #0a0a0a;
          font-family: 'Syne', sans-serif;
          color: #f0ece3;
          display: flex;
          flex-direction: column;
          position: relative;
          overflow: hidden;
        }

        .db-root::before {
          content: '';
          position: fixed;
          inset: 0;
          background:
            radial-gradient(ellipse 60% 50% at 80% 20%, rgba(255,200,80,0.07) 0%, transparent 60%),
            radial-gradient(ellipse 40% 60% at 10% 80%, rgba(255,100,60,0.05) 0%, transparent 60%);
          pointer-events: none;
          z-index: 0;
        }

        /* Grid lines */
        .db-root::after {
          content: '';
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
          background-size: 60px 60px;
          pointer-events: none;
          z-index: 0;
        }

        /* NAV */
        .db-nav {
          position: relative;
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 40px;
          border-bottom: 1px solid rgba(255,255,255,0.08);
          backdrop-filter: blur(12px);
        }

        .db-brand {
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.25em;
          text-transform: uppercase;
          color: #f0ece3;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .db-brand::before {
          content: '';
          display: block;
          width: 8px;
          height: 8px;
          background: #f5c842;
          border-radius: 50%;
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.4); }
        }

        .db-signout-nav {
          background: none;
          border: 1px solid rgba(255,255,255,0.15);
          color: rgba(240,236,227,0.6);
          padding: 8px 18px;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.1em;
          cursor: pointer;
          transition: all 0.2s;
          text-transform: uppercase;
        }

        .db-signout-nav:hover {
          border-color: #f5c842;
          color: #f5c842;
        }

        /* CONTENT */
        .db-content {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
          position: relative;
          z-index: 1;
        }

        .db-card {
          width: 100%;
          max-width: 560px;
          animation: fadeUp 0.6s ease both;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(30px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* Label strip */
        .db-label-strip {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 32px;
        }

        .db-label-strip span {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(240,236,227,0.35);
        }

        .db-label-strip::after {
          content: '';
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,0.1);
        }

        /* Avatar block */
        .db-avatar-row {
          display: flex;
          align-items: flex-end;
          gap: 24px;
          margin-bottom: 28px;
        }

        .db-avatar {
          width: 80px;
          height: 80px;
          background: #f5c842;
          color: #0a0a0a;
          font-size: 28px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          position: relative;
        }

        .db-avatar::after {
          content: '';
          position: absolute;
          inset: -4px;
          border: 1px solid rgba(245,200,66,0.3);
        }

        .db-name-block h2 {
          font-size: 36px;
          font-weight: 800;
          line-height: 1;
          letter-spacing: -0.02em;
          margin-bottom: 6px;
        }

        .db-email {
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          color: rgba(240,236,227,0.45);
          letter-spacing: 0.05em;
        }

        /* Divider */
        .db-divider {
          height: 1px;
          background: linear-gradient(90deg, rgba(255,255,255,0.15), transparent);
          margin: 28px 0;
        }

        /* Meta row */
        .db-meta {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          color: rgba(240,236,227,0.35);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 28px;
        }

        .db-meta strong {
          color: rgba(240,236,227,0.6);
        }

        /* Stats */
        .db-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2px;
          margin-bottom: 36px;
        }

        .db-stat {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          padding: 18px 14px;
          transition: background 0.2s;
        }

        .db-stat:hover {
          background: rgba(245,200,66,0.06);
          border-color: rgba(245,200,66,0.2);
        }

        .db-stat-icon {
          font-size: 20px;
          margin-bottom: 8px;
          display: block;
        }

        .db-stat-label {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: rgba(240,236,227,0.4);
        }

        /* Buttons */
        .db-btn-group {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .db-btn-editor {
          width: 100%;
          background: #f5c842;
          color: #0a0a0a;
          border: none;
          padding: 16px 24px;
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
          overflow: hidden;
        }

        .db-btn-editor::after {
          content: '→';
          position: absolute;
          right: 20px;
          top: 50%;
          transform: translateY(-50%);
          transition: transform 0.2s;
        }

        .db-btn-editor:hover {
          background: #f0ece3;
        }

        .db-btn-editor:hover::after {
          transform: translateY(-50%) translateX(4px);
        }

        .db-btn-signout {
          width: 100%;
          background: none;
          color: rgba(240,236,227,0.45);
          border: 1px solid rgba(255,255,255,0.1);
          padding: 12px 24px;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.2s;
        }

        .db-btn-signout:hover {
          border-color: rgba(255,255,255,0.25);
          color: rgba(240,236,227,0.75);
        }
      `}</style>

      {/* NAV */}
      <nav className="db-nav">
        <span className="db-brand">VI Notes Project</span>
        <button className="db-signout-nav" onClick={logout} id="logout-btn">Sign Out</button>
      </nav>

      {/* CONTENT */}
      <div className="db-content">
        <div className="db-card">
          <div className="db-label-strip"><span>User Dashboard</span></div>

          <div className="db-avatar-row">
            <div className="db-avatar">{user ? getInitials(user.name) : '?'}</div>
            <div className="db-name-block">
              <h2>Welcome,<br />{user?.name}.</h2>
              <p className="db-email">{user?.email}</p>
            </div>
          </div>

          <div className="db-divider" />

          <p className="db-meta">
            Member since&nbsp;&nbsp;<strong>{user?.createdAt ? formatDate(user.createdAt) : '—'}</strong>
          </p>

          <div className="db-stats">
            <div className="db-stat">
              <span className="db-stat-icon">✓</span>
              <span className="db-stat-label">Verified</span>
            </div>
            <div className="db-stat">
              <span className="db-stat-icon">🔒</span>
              <span className="db-stat-label">Secured</span>
            </div>
            <div className="db-stat">
              <span className="db-stat-icon">⚡</span>
              <span className="db-stat-label">Active</span>
            </div>
          </div>

          <div className="db-btn-group">
            <button className="db-btn-editor" onClick={() => navigate('/editor')} id="open-editor-btn">
              Open Editor
            </button>
            <button className="db-btn-signout" onClick={logout} id="dashboard-logout">
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}