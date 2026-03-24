import { useState } from 'react';

interface AuthProps {
  onLogin: (token: string) => void;
}

export default function Auth({ onLogin }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    
    try {
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Something went wrong');

      if (isLogin) {
        onLogin(data.token);
      } else {
        setIsLogin(true);
        setError('Registration successful! Welcome to the premium tier. Please login.');
        setEmail('');
        setPassword('');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel fade-in" style={{ padding: '3rem', width: '100%', maxWidth: '420px', textAlign: 'center' }}>
      <h1 className="logo-text" style={{ fontSize: '2.5rem', marginBottom: '0.5rem', letterSpacing: '-1px' }}>Vi Notes</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.95rem' }}>Authenticity verification platform</p>
      
      {error && <div style={{ 
        background: error.includes('successful') ? 'rgba(0, 229, 255, 0.1)' : 'rgba(255, 50, 50, 0.1)', 
        color: error.includes('successful') ? 'var(--accent-cyan)' : '#ff4d4d', 
        padding: '0.8rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.05)',
        fontSize: '0.9rem'
      }}>
        {error}
      </div>}
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', gap: '0.4rem' }}>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase' }}>Email Address</label>
          <input 
            type="email" 
            placeholder="you@domain.com" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            style={{ padding: '0.9rem 1rem', fontSize: '1rem' }}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', gap: '0.4rem' }}>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase' }}>Password</label>
          <input 
            type="password" 
            placeholder="••••••••" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            style={{ padding: '0.9rem 1rem', fontSize: '1rem' }}
          />
        </div>
        <button type="submit" className="btn-primary" style={{ padding: '1rem', fontSize: '1rem', marginTop: '0.5rem', fontWeight: 600 }} disabled={loading}>
          {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
        </button>
      </form>
      
      <button 
        onClick={() => { setIsLogin(!isLogin); setError(''); }} 
        style={{ marginTop: '1.5rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem', transition: 'color 0.2s' }}
        onMouseOver={e => e.currentTarget.style.color = 'var(--text-primary)'}
        onMouseOut={e => e.currentTarget.style.color = 'var(--text-muted)'}
      >
        {isLogin ? "Don't have an account? " : "Already have an account? "}
        <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>{isLogin ? 'Sign Up' : 'Log In'}</span>
      </button>
    </div>
  );
}
