import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

const AuthPage = () => {
  const [tab, setTab] = useState('login');
  const [form, setForm] = useState({ email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // After login go back to where they came from, or dashboard
  const from =
    (location.state && location.state.from && location.state.from.pathname) ||
    '/dashboard';

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { setError('All fields are required.'); return; }
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(
        (err.response && err.response.data && err.response.data.message) ||
        'Login failed. Try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password || !form.confirm) { setError('All fields are required.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      await register(form.email, form.password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(
        (err.response && err.response.data && err.response.data.message) ||
        'Registration failed. Try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (t) => {
    setTab(t);
    setError('');
    setForm({ email: '', password: '', confirm: '' });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-logo">
          <div className="auth-logo-icon">Vi</div>
          <span className="auth-logo-text">Vi-<em>Notes</em></span>
        </div>

        <div className="auth-tabs">
          <button
            className={'auth-tab' + (tab === 'login' ? ' auth-tab-active' : '')}
            onClick={() => switchTab('login')}
          >Sign in</button>
          <button
            className={'auth-tab' + (tab === 'register' ? ' auth-tab-active' : '')}
            onClick={() => switchTab('register')}
          >Register</button>
        </div>

        {tab === 'login' && (
          <form onSubmit={handleLogin} className="auth-form" noValidate>
            <div className="auth-field">
              <label className="auth-label">Email</label>
              <input className="auth-input" type="email" placeholder="you@example.com"
                value={form.email} onChange={update('email')} autoComplete="email" />
            </div>
            <div className="auth-field">
              <label className="auth-label">Password</label>
              <input className="auth-input" type="password" placeholder="••••••••"
                value={form.password} onChange={update('password')} autoComplete="current-password" />
            </div>
            {error && <p className="auth-error">{error}</p>}
            <button className="auth-btn" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        )}

        {tab === 'register' && (
          <form onSubmit={handleRegister} className="auth-form" noValidate>
            <div className="auth-field">
              <label className="auth-label">Email</label>
              <input className="auth-input" type="email" placeholder="you@example.com"
                value={form.email} onChange={update('email')} autoComplete="email" />
            </div>
            <div className="auth-field">
              <label className="auth-label">Password</label>
              <input className="auth-input" type="password" placeholder="Min. 6 characters"
                value={form.password} onChange={update('password')} autoComplete="new-password" />
            </div>
            <div className="auth-field">
              <label className="auth-label">Confirm password</label>
              <input className="auth-input" type="password" placeholder="Repeat password"
                value={form.confirm} onChange={update('confirm')} autoComplete="new-password" />
            </div>
            {error && <p className="auth-error">{error}</p>}
            <button className="auth-btn" type="submit" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        )}

        <p className="auth-tagline">
          <span className="auth-dot"></span>
          Real-time human writing verification
        </p>
      </div>
    </div>
  );
};

export default AuthPage;