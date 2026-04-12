import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      height: 56,
      background: 'rgba(5,8,16,0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border-faint)',
      display: 'flex', alignItems: 'center',
      padding: '0 24px',
      gap: 0,
    }}>
      {/* Logo */}
      <Link to={user ? '/dashboard' : '/'} style={{
        display: 'flex', alignItems: 'center', gap: 10, marginRight: 'auto',
        textDecoration: 'none',
      }}>
        <div style={{
          width: 28, height: 28,
          background: 'linear-gradient(135deg, var(--teal), var(--violet))',
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.75rem', fontWeight: 700, color: '#000',
          fontFamily: 'var(--font-mono)',
          boxShadow: '0 0 16px rgba(0,229,195,0.3)',
        }}>vi</div>
        <span style={{
          fontSize: '0.95rem', fontWeight: 600, letterSpacing: '-0.01em',
          color: 'var(--ink)',
        }}>notes</span>
        <span style={{
          fontSize: '0.6rem', fontFamily: 'var(--font-mono)',
          color: 'var(--teal)', background: 'var(--teal-dim)',
          border: '1px solid rgba(0,229,195,0.2)',
          padding: '2px 7px', borderRadius: 'var(--r-full)',
          letterSpacing: '0.06em', marginLeft: 2,
        }}>BETA</span>
      </Link>

      {/* Nav links */}
      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {[
            { to: '/dashboard', label: 'Dashboard' },
            { to: '/editor', label: 'New Session' },
            { to: '/analytics', label: 'Analytics' },
          ].map(({ to, label }) => (
            <Link key={to} to={to} style={{
              padding: '6px 14px',
              borderRadius: 'var(--r-sm)',
              fontSize: '0.82rem', fontWeight: 500,
              color: isActive(to) ? 'var(--ink)' : 'var(--ink-3)',
              background: isActive(to) ? 'var(--raised)' : 'transparent',
              transition: 'all 0.15s',
            }}
              onMouseEnter={e => { if (!isActive(to)) (e.currentTarget as HTMLAnchorElement).style.color = 'var(--ink-2)'; }}
              onMouseLeave={e => { if (!isActive(to)) (e.currentTarget as HTMLAnchorElement).style.color = 'var(--ink-3)'; }}
            >{label}</Link>
          ))}
        </div>
      )}

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 16 }}>
        {user ? (
          <>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '5px 12px',
              background: 'var(--raised)',
              border: '1px solid var(--border-faint)',
              borderRadius: 'var(--r-full)',
              fontSize: '0.78rem', color: 'var(--ink-2)',
            }}>
              <div style={{
                width: 20, height: 20, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--teal), var(--violet))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.6rem', fontWeight: 700, color: '#000',
              }}>
                {user.displayName?.charAt(0).toUpperCase() || 'U'}
              </div>
              <span style={{ maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.displayName}
              </span>
            </div>
            <button
              onClick={handleLogout}
              style={{
                padding: '5px 12px',
                borderRadius: 'var(--r-sm)',
                border: '1px solid var(--border-faint)',
                color: 'var(--ink-3)',
                fontSize: '0.78rem',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--rose)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(244,63,94,0.3)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--ink-3)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-faint)'; }}
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{
              padding: '6px 16px',
              borderRadius: 'var(--r-sm)',
              color: 'var(--ink-2)', fontSize: '0.82rem', fontWeight: 500,
            }}>Log in</Link>
            <Link to="/register" style={{
              padding: '6px 16px',
              borderRadius: 'var(--r-sm)',
              background: 'var(--teal)', color: '#000',
              fontSize: '0.82rem', fontWeight: 600,
              boxShadow: '0 0 16px rgba(0,229,195,0.25)',
            }}>Get started</Link>
          </>
        )}
      </div>
    </nav>
  );
};
