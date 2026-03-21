import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import '../styles/auth.css';

/**
 * Login page with email and password
 */
export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <h1>Vi-Notes</h1>
          <p>Authenticity Verification Platform</p>
        </div>

        <div className="login-content">
          <h2>Sign In</h2>
          
          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                disabled={isLoading}
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-link">
            <p>Don't have an account? <Link to="/register">Register here</Link></p>
          </div>

          {/* <div className="demo-credentials">
            <h3>Demo Accounts</h3>
            <div className="demo-account">
              <p><strong>👨‍🎓 Student Account</strong></p>
              <p><strong>Email:</strong> demo@example.com</p>
              <p><strong>Password:</strong> password123</p>
            </div>
            <div className="demo-account">
              <p><strong>👨‍🏫 Teacher Account</strong></p>
              <p><strong>Email:</strong> teacher@example.com</p>
              <p><strong>Password:</strong> teacher123</p>
            </div> */}
          
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
