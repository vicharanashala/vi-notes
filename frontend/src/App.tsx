import { useState } from 'react';
import Auth from './components/Auth';
import Editor from './components/Editor';
import './index.css';

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));

  const handleLogin = (newToken: string) => {
    setToken(newToken);
    localStorage.setItem('token', newToken);
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('token');
  };

  return (
    <div className="app-container fade-in" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {token && (
        <header className="glass-panel" style={{ 
          display: 'flex', justifyContent: 'space-between', padding: '1.2rem 2rem',
          margin: '1rem', borderRadius: '12px', alignItems: 'center',
          boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
        }}>
          <h1 className="logo-text" style={{ fontSize: '1.6rem', letterSpacing: '-0.5px' }}>Vi Notes</h1>
          <button className="btn-secondary" onClick={handleLogout} style={{ padding: '0.5rem 1.2rem', fontWeight: 600 }}>
            Log out
          </button>
        </header>
      )}
      
      <main style={{ flex: 1, display: 'flex', alignItems: token ? 'stretch' : 'center', justifyContent: 'center', margin: '0 1rem 1rem' }}>
        {!token ? (
          <Auth onLogin={handleLogin} />
        ) : (
          <Editor />
        )}
      </main>
    </div>
  );
}

export default App;
