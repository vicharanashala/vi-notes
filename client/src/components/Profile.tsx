import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Profile: React.FC = () => {
  const { user, login, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setBio(user.bio || '');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await api.put('/auth/profile', { name, bio });
      const token = localStorage.getItem('token');
      if (token) {
        login(token, res.data);
      }
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (err: any) {
      console.error('Update failed:', err);
      setMessage({ type: 'error', text: 'Failed to update profile.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="editor-container">
      <header className="editor-header">
        <div className="logo" onClick={() => navigate('/editor')} style={{ cursor: 'pointer' }}>
          Vi-Notes
        </div>
        <div className="user-menu">
          <button onClick={() => navigate('/editor')} className="btn-secondary">Editor</button>
          <button onClick={() => navigate('/sessions')} className="btn-secondary">My Sessions</button>
          <button onClick={logout} className="btn-secondary">Logout</button>
        </div>
      </header>

      <main className="editor-main" style={{ flexDirection: 'column', alignItems: 'center' }}>
        <div className="auth-card" style={{ maxWidth: '600px', width: '100%', marginTop: '2rem' }}>
          <h1>Account Settings</h1>
          <p className="subtitle">Manage your profile and account details</p>

          {message.text && (
            <div className={`${message.type === 'error' ? 'error-message' : 'save-status success'}`}
                 style={message.type === 'success' ? {
                   padding: '0.75rem',
                   marginBottom: '1.5rem',
                   borderRadius: '0.5rem',
                   fontSize: '0.8125rem',
                   textAlign: 'center',
                   background: '#f0fdf4',
                   color: '#10b981',
                   border: '1px solid #dcfce7'
                 } : {}}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" value={user?.email || ''} disabled style={{ backgroundColor: '#f8fafc', cursor: 'not-allowed' }} />
            </div>

            <div className="form-group">
              <label htmlFor="name">Display Name</label>
              <input
                id="name"
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="bio">Bio</label>
              <textarea
                id="bio"
                placeholder="Tell us about your writing style..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color)',
                  height: '100px',
                  resize: 'none',
                  fontFamily: 'inherit',
                  fontSize: '0.9375rem'
                }}
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Profile;
