import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 4) { setError('Password must be at least 4 characters'); return; }
    setLoading(true);
    try {
      await register(displayName, email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--void)', position: 'relative', overflow: 'hidden', padding: '2rem',
    }}>
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `linear-gradient(rgba(0,229,195,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,195,0.03) 1px, transparent 1px)`,
        backgroundSize: '48px 48px',
      }} />
      <div style={{
        position: 'absolute', top: '30%', left: '10%',
        width: 350, height: 350,
        background: 'radial-gradient(circle, rgba(0,229,195,0.07) 0%, transparent 65%)',
      }} />

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 420, animation: 'fadeUp 0.6s ease' }}>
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

        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border-soft)',
          borderRadius: 'var(--r-xl)', padding: '40px 36px',
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
        }}>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 6 }}>
            Create account
          </h1>
          <p style={{ color: 'var(--ink-3)', fontSize: '0.85rem', marginBottom: 32 }}>
            Start building your authorship profile
          </p>

          {error && (
            <div style={{
              padding: '10px 14px', borderRadius: 'var(--r-sm)',
              background: 'var(--rose-dim)', border: '1px solid rgba(244,63,94,0.3)',
              color: 'var(--rose)', fontSize: '0.82rem', marginBottom: 20,
            }}>{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            {[
              { label: 'DISPLAY NAME', value: displayName, setValue: setDisplayName, type: 'text', placeholder: 'Jane Smith' },
              { label: 'EMAIL', value: email, setValue: setEmail, type: 'email', placeholder: 'you@example.com' },
              { label: 'PASSWORD', value: password, setValue: setPassword, type: 'password', placeholder: 'at least 4 characters' },
            ].map(({ label, value, setValue, type, placeholder }) => (
              <div key={label} style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--ink-3)', marginBottom: 6, fontWeight: 500, letterSpacing: '0.04em' }}>
                  {label}
                </label>
                <input
                  type={type} value={value}
                  onChange={e => setValue(e.target.value)}
                  required placeholder={placeholder}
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
            ))}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '13px',
                borderRadius: 'var(--r-md)',
                background: loading ? 'var(--float)' : 'var(--teal)',
                color: loading ? 'var(--ink-3)' : '#000',
                fontSize: '0.92rem', fontWeight: 700,
                marginTop: 12, transition: 'all 0.15s',
                boxShadow: loading ? 'none' : '0 0 24px rgba(0,229,195,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
            >
              {loading ? (
                <>
                  <span style={{ width: 14, height: 14, border: '2px solid var(--ink-4)', borderTopColor: 'var(--ink-2)', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                  Creating account…
                </>
              ) : 'Create account →'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.82rem', color: 'var(--ink-3)' }}>
            Already have one?{' '}
            <Link to="/login" style={{ color: 'var(--teal)', fontWeight: 500 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
