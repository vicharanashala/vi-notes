import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--void)', position: 'relative', overflow: 'hidden',
      padding: '2rem',
    }}>
      {/* Background */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `linear-gradient(rgba(0,229,195,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,195,0.03) 1px, transparent 1px)`,
        backgroundSize: '48px 48px',
      }} />
      <div style={{
        position: 'absolute', top: '20%', right: '15%',
        width: 300, height: 300,
        background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 65%)',
      }} />

      <div style={{
        position: 'relative', zIndex: 1,
        width: '100%', maxWidth: 420,
        animation: 'fadeUp 0.6s ease',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, background: 'linear-gradient(135deg, var(--teal), var(--violet))',
              borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.9rem', fontWeight: 700, color: '#000', fontFamily: 'var(--font-mono)',
              boxShadow: '0 0 24px rgba(0,229,195,0.3)',
            }}>vi</div>
            <span style={{ fontSize: '1.1rem', fontWeight: 600 }}>notes</span>
          </Link>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border-soft)',
          borderRadius: 'var(--r-xl)', padding: '40px 36px',
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
        }}>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 6 }}>
            Welcome back
          </h1>
          <p style={{ color: 'var(--ink-3)', fontSize: '0.85rem', marginBottom: 32 }}>
            Sign in to your authorship account
          </p>

          {error && (
            <div style={{
              padding: '10px 14px', borderRadius: 'var(--r-sm)',
              background: 'var(--rose-dim)', border: '1px solid rgba(244,63,94,0.3)',
              color: 'var(--rose)', fontSize: '0.82rem', marginBottom: 20,
            }}>{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--ink-3)', marginBottom: 6, fontWeight: 500, letterSpacing: '0.04em' }}>
                EMAIL
              </label>
              <input
                type="email" value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                style={{
                  width: '100%', padding: '11px 14px',
                  background: 'var(--raised)', border: '1px solid var(--border-soft)',
                  borderRadius: 'var(--r-sm)', color: 'var(--ink)',
                  fontSize: '0.9rem', outline: 'none', transition: 'border-color 0.2s',
                }}
                onFocus={e => (e.target.style.borderColor = 'var(--teal)')}
                onBlur={e => (e.target.style.borderColor = 'var(--border-soft)')}
              />
            </div>
            <div style={{ marginBottom: 28 }}>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--ink-3)', marginBottom: 6, fontWeight: 500, letterSpacing: '0.04em' }}>
                PASSWORD
              </label>
              <input
                type="password" value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                style={{
                  width: '100%', padding: '11px 14px',
                  background: 'var(--raised)', border: '1px solid var(--border-soft)',
                  borderRadius: 'var(--r-sm)', color: 'var(--ink)',
                  fontSize: '0.9rem', outline: 'none', transition: 'border-color 0.2s',
                }}
                onFocus={e => (e.target.style.borderColor = 'var(--teal)')}
                onBlur={e => (e.target.style.borderColor = 'var(--border-soft)')}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '13px',
                borderRadius: 'var(--r-md)',
                background: loading ? 'var(--float)' : 'var(--teal)',
                color: loading ? 'var(--ink-3)' : '#000',
                fontSize: '0.92rem', fontWeight: 700,
                transition: 'all 0.15s',
                boxShadow: loading ? 'none' : '0 0 24px rgba(0,229,195,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
            >
              {loading ? (
                <>
                  <span style={{ width: 14, height: 14, border: '2px solid var(--ink-4)', borderTopColor: 'var(--ink-2)', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                  Signing in…
                </>
              ) : 'Sign in'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.82rem', color: 'var(--ink-3)' }}>
            No account?{' '}
            <Link to="/register" style={{ color: 'var(--teal)', fontWeight: 500 }}>Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
