import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');
  const { register, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => { clearError(); }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) clearError();
    if (localError) setLocalError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }
    if (formData.password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return;
    }
    setSubmitting(true);
    const success = await register(formData.name, formData.email, formData.password);
    if (success) navigate('/dashboard', { replace: true });
    setSubmitting(false);
  };

  const displayError = localError || error;

  return (
    <div className="rg-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=DM+Mono:wght@300;400&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .rg-root {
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
          .rg-root { grid-template-columns: 1fr; }
          .rg-left { display: none; }
        }

        /* LEFT PANEL */
        .rg-left {
          position: relative;
          background: #0f0f0f;
          border-right: 1px solid rgba(255,255,255,0.06);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 48px;
          overflow: hidden;
        }

        .rg-left::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 80% 60% at 70% 40%, rgba(255,100,60,0.07) 0%, transparent 70%);
          pointer-events: none;
        }

        .rg-left-brand {
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.25em;
          text-transform: uppercase;
          color: #ff6e42;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .rg-left-brand::before {
          content: '';
          width: 6px; height: 6px;
          background: #ff6e42;
          border-radius: 50%;
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.5); }
        }

        .rg-left-num {
          font-family: 'DM Mono', monospace;
          font-size: 120px;
          font-weight: 300;
          color: rgba(255,255,255,0.04);
          line-height: 1;
          position: absolute;
          bottom: 130px;
          left: 40px;
          letter-spacing: -0.05em;
          pointer-events: none;
        }

        .rg-left-headline {
          font-size: clamp(38px, 4.5vw, 60px);
          font-weight: 800;
          line-height: 0.95;
          letter-spacing: -0.03em;
        }

        .rg-left-headline em {
          font-style: normal;
          color: #ff6e42;
        }

        .rg-left-steps {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .rg-step {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .rg-step-num {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          color: #ff6e42;
          letter-spacing: 0.1em;
          flex-shrink: 0;
          width: 20px;
        }

        .rg-step-line {
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,0.06);
        }

        .rg-step-text {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          color: rgba(240,236,227,0.35);
          letter-spacing: 0.05em;
        }

        /* RIGHT PANEL */
        .rg-right {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 32px;
          position: relative;
          background: #0a0a0a;
        }

        .rg-right::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
        }

        .rg-form-wrap {
          width: 100%;
          max-width: 400px;
          position: relative;
          z-index: 1;
          animation: slideIn 0.5s ease both;
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateX(20px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        .rg-form-header {
          margin-bottom: 36px;
        }

        .rg-form-eyebrow {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.25em;
          text-transform: uppercase;
          color: #ff6e42;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .rg-form-eyebrow::before {
          content: '';
          width: 24px; height: 1px;
          background: #ff6e42;
        }

        .rg-form-title {
          font-size: 34px;
          font-weight: 800;
          letter-spacing: -0.02em;
          line-height: 1;
        }

        .rg-form-sub {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          color: rgba(240,236,227,0.35);
          margin-top: 8px;
        }

        /* Alert */
        .rg-alert {
          background: rgba(255,80,60,0.08);
          border: 1px solid rgba(255,80,60,0.3);
          color: #ff7060;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          padding: 12px 14px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        /* Form */
        .rg-group {
          margin-bottom: 16px;
        }

        .rg-label {
          display: block;
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(240,236,227,0.4);
          margin-bottom: 7px;
        }

        .rg-input-wrap { position: relative; }

        .rg-input {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          color: #f0ece3;
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          padding: 13px 44px 13px 14px;
          outline: none;
          transition: border-color 0.2s, background 0.2s;
        }

        .rg-input::placeholder { color: rgba(240,236,227,0.18); }

        .rg-input:focus {
          border-color: #ff6e42;
          background: rgba(255,110,66,0.04);
        }

        .rg-input-icon {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 14px;
          opacity: 0.35;
          pointer-events: none;
        }

        .rg-pw-toggle {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          font-size: 14px;
          opacity: 0.45;
          transition: opacity 0.2s;
        }

        .rg-pw-toggle:hover { opacity: 1; }

        /* Submit */
        .rg-submit {
          width: 100%;
          background: #ff6e42;
          color: #fff;
          border: none;
          padding: 16px 24px;
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          cursor: pointer;
          margin-top: 24px;
          transition: background 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          position: relative;
        }

        .rg-submit::after {
          content: '→';
          transition: transform 0.2s;
        }

        .rg-submit:hover:not(:disabled) { background: #e05530; }
        .rg-submit:hover:not(:disabled)::after { transform: translateX(4px); }
        .rg-submit:disabled { opacity: 0.35; cursor: not-allowed; }

        .rg-spinner {
          width: 15px; height: 15px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        /* Footer */
        .rg-footer {
          margin-top: 24px;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          color: rgba(240,236,227,0.3);
          text-align: center;
        }

        .rg-footer a {
          color: #ff6e42;
          text-decoration: none;
          border-bottom: 1px solid rgba(255,110,66,0.3);
          transition: border-color 0.2s;
        }

        .rg-footer a:hover { border-color: #ff6e42; }
      `}</style>

      {/* LEFT */}
      <div className="rg-left">
        <div className="rg-left-brand">VI Notes Project</div>
        <div>
          <div className="rg-left-headline">
            Start<br />something<br /><em>new.</em>
          </div>
        </div>
        <div className="rg-left-num">01</div>
        <div className="rg-left-steps">
          {['Create your account', 'Verify your email', 'Start taking notes'].map((txt, i) => (
            <div className="rg-step" key={i}>
              <span className="rg-step-num">0{i + 1}</span>
              <span className="rg-step-line" />
              <span className="rg-step-text">{txt}</span>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT */}
      <div className="rg-right">
        <div className="rg-form-wrap">
          <div className="rg-form-header">
            <div className="rg-form-eyebrow">New Account</div>
            <h1 className="rg-form-title">Create Account</h1>
            <p className="rg-form-sub">Join us and get started today</p>
          </div>

          {displayError && (
            <div className="rg-alert">
              <span>⚠</span><span>{displayError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} id="register-form">
            <div className="rg-group">
              <label className="rg-label" htmlFor="reg-name">Full Name</label>
              <div className="rg-input-wrap">
                <input id="reg-name" className="rg-input" type="text" name="name" placeholder="John Doe" value={formData.name} onChange={handleChange} required />
                <span className="rg-input-icon">👤</span>
              </div>
            </div>

            <div className="rg-group">
              <label className="rg-label" htmlFor="reg-email">Email Address</label>
              <div className="rg-input-wrap">
                <input id="reg-email" className="rg-input" type="email" name="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} required autoComplete="email" />
                <span className="rg-input-icon">✉️</span>
              </div>
            </div>

            <div className="rg-group">
              <label className="rg-label" htmlFor="reg-password">Password</label>
              <div className="rg-input-wrap">
                <input id="reg-password" className="rg-input" type={showPassword ? 'text' : 'password'} name="password" placeholder="Min. 6 characters" value={formData.password} onChange={handleChange} required autoComplete="new-password" />
                <span className="rg-input-icon">🔒</span>
                <button type="button" className="rg-pw-toggle" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>{showPassword ? '🙈' : '👁️'}</button>
              </div>
            </div>

            <div className="rg-group">
              <label className="rg-label" htmlFor="reg-confirm">Confirm Password</label>
              <div className="rg-input-wrap">
                <input id="reg-confirm" className="rg-input" type={showPassword ? 'text' : 'password'} name="confirmPassword" placeholder="Re-enter password" value={formData.confirmPassword} onChange={handleChange} required autoComplete="new-password" />
                <span className="rg-input-icon">🔒</span>
              </div>
            </div>

            <button
              type="submit"
              className="rg-submit"
              disabled={submitting || !formData.name || !formData.email || !formData.password || !formData.confirmPassword}
              id="register-submit"
            >
              {submitting ? (
                <><div className="rg-spinner" /><span>Creating account</span></>
              ) : (
                <span>Create Account</span>
              )}
            </button>
          </form>

          <p className="rg-footer">
            Already have an account?&nbsp;&nbsp;<Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}