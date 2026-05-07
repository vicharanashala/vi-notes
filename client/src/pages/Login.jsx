import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { login, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => { clearError(); }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const success = await login(formData.email, formData.password);
    if (success) navigate('/dashboard', { replace: true });
    setSubmitting(false);
  };

  return (
    <div className="ln-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=DM+Mono:wght@300;400&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .ln-root {
          min-height: 100vh;
          background: #0a0a0a;
          font-family: 'Syne', sans-serif;
          color: #f0ece3;
          display: grid;
          grid-template-columns: 1fr 1fr;
          position: relative;
          overflow: hidden;
        }

        @media (max-width: 768px) {
          .ln-root { grid-template-columns: 1fr; }
          .ln-left { display: none; }
        }

        /* LEFT PANEL */
        .ln-left {
          position: relative;
          background: #111;
          border-right: 1px solid rgba(255,255,255,0.06);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 48px;
          overflow: hidden;
        }

        .ln-left::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 80% 60% at 30% 60%, rgba(245,200,66,0.08) 0%, transparent 70%);
          pointer-events: none;
        }

        .ln-left-brand {
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.25em;
          text-transform: uppercase;
          color: #f5c842;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .ln-left-brand::before {
          content: '';
          width: 6px; height: 6px;
          background: #f5c842;
          border-radius: 50%;
        }

        .ln-left-headline {
          font-size: clamp(42px, 5vw, 68px);
          font-weight: 800;
          line-height: 0.95;
          letter-spacing: -0.03em;
        }

        .ln-left-headline em {
          font-style: normal;
          color: #f5c842;
        }

        .ln-left-sub {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          color: rgba(240,236,227,0.3);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-top: 20px;
        }

        /* Decorative lines */
        .ln-deco-lines {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 220px;
          height: 220px;
          opacity: 0.07;
        }

        /* RIGHT PANEL */
        .ln-right {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 32px;
          position: relative;
          background: #0a0a0a;
        }

        .ln-right::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
        }

        .ln-form-wrap {
          width: 100%;
          max-width: 380px;
          position: relative;
          z-index: 1;
          animation: slideIn 0.5s ease both;
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateX(20px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        .ln-form-header {
          margin-bottom: 40px;
        }

        .ln-form-eyebrow {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.25em;
          text-transform: uppercase;
          color: #f5c842;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .ln-form-eyebrow::before {
          content: '';
          width: 24px; height: 1px;
          background: #f5c842;
        }

        .ln-form-title {
          font-size: 36px;
          font-weight: 800;
          letter-spacing: -0.02em;
          line-height: 1;
        }

        .ln-form-sub {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          color: rgba(240,236,227,0.35);
          margin-top: 8px;
        }

        /* Alert */
        .ln-alert {
          background: rgba(255,80,60,0.1);
          border: 1px solid rgba(255,80,60,0.3);
          color: #ff7060;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          padding: 12px 14px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 8px;
          letter-spacing: 0.03em;
        }

        /* Form groups */
        .ln-group {
          margin-bottom: 20px;
        }

        .ln-label {
          display: block;
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(240,236,227,0.45);
          margin-bottom: 8px;
        }

        .ln-input-wrap {
          position: relative;
        }

        .ln-input {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          color: #f0ece3;
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          padding: 14px 44px 14px 14px;
          outline: none;
          transition: border-color 0.2s, background 0.2s;
          letter-spacing: 0.03em;
        }

        .ln-input::placeholder { color: rgba(240,236,227,0.2); }

        .ln-input:focus {
          border-color: #f5c842;
          background: rgba(245,200,66,0.04);
        }

        .ln-input-icon {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 14px;
          opacity: 0.4;
          pointer-events: none;
        }

        .ln-pw-toggle {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          font-size: 14px;
          opacity: 0.5;
          transition: opacity 0.2s;
        }

        .ln-pw-toggle:hover { opacity: 1; }

        /* Submit */
        .ln-submit {
          width: 100%;
          background: #f5c842;
          color: #0a0a0a;
          border: none;
          padding: 16px 24px;
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          cursor: pointer;
          margin-top: 28px;
          transition: background 0.2s, transform 0.15s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          position: relative;
        }

        .ln-submit::after {
          content: '→';
          transition: transform 0.2s;
        }

        .ln-submit:hover:not(:disabled) { background: #f0ece3; }
        .ln-submit:hover:not(:disabled)::after { transform: translateX(4px); }
        .ln-submit:disabled { opacity: 0.4; cursor: not-allowed; }

        /* Spinner */
        .ln-spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(10,10,10,0.3);
          border-top-color: #0a0a0a;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        /* Footer */
        .ln-footer {
          margin-top: 28px;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          color: rgba(240,236,227,0.3);
          text-align: center;
          letter-spacing: 0.05em;
        }

        .ln-footer a {
          color: #f5c842;
          text-decoration: none;
          border-bottom: 1px solid rgba(245,200,66,0.3);
          transition: border-color 0.2s;
        }

        .ln-footer a:hover { border-color: #f5c842; }
      `}</style>

      {/* LEFT */}
      <div className="ln-left">
        <div className="ln-left-brand">VI Notes Project</div>
        <div>
          <div className="ln-left-headline">
            Your<br />notes.<br /><em>Secured.</em>
          </div>
          <p className="ln-left-sub">// Sign in to continue</p>
        </div>
        <svg className="ln-deco-lines" viewBox="0 0 220 220" fill="none">
          {[0,1,2,3,4,5,6].map(i => (
            <line key={i} x1={i*35} y1="0" x2="220" y2={220-i*35} stroke="white" strokeWidth="1"/>
          ))}
        </svg>
      </div>

      {/* RIGHT */}
      <div className="ln-right">
        <div className="ln-form-wrap">
          <div className="ln-form-header">
            <div className="ln-form-eyebrow">Authentication</div>
            <h1 className="ln-form-title">Welcome Back</h1>
            <p className="ln-form-sub">Sign in to your account to continue</p>
          </div>

          {error && (
            <div className="ln-alert">
              <span>⚠</span><span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} id="login-form">
            <div className="ln-group">
              <label className="ln-label" htmlFor="login-email">Email Address</label>
              <div className="ln-input-wrap">
                <input
                  id="login-email"
                  className="ln-input"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="off"
                />
                <span className="ln-input-icon">✉️</span>
              </div>
            </div>

            <div className="ln-group">
              <label className="ln-label" htmlFor="login-password">Password</label>
              <div className="ln-input-wrap">
                <input
                  id="login-password"
                  className="ln-input"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="ln-pw-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="ln-submit"
              disabled={submitting || !formData.email || !formData.password}
              id="login-submit"
            >
              {submitting ? (
                <><div className="ln-spinner" /><span>Signing in</span></>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          <p className="ln-footer">
            Don't have an account?&nbsp;&nbsp;<Link to="/register">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}