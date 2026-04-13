import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sun, Moon, PenTool, LogOut, User, Layout } from 'lucide-react';

const Logo = () => (
  <div className="flex items-center gap-2 group">
    <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20 group-hover:rotate-6 transition-transform border border-white/10">
      <span className="text-lg font-black text-white italic">V</span>
    </div>
    <span className="text-lg font-bold tracking-tight text-white">Vi-Notes</span>
  </div>
);

const Navbar = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('isAuthenticated') === 'true');
  const [isLightMode, setIsLightMode] = useState(() => localStorage.getItem('theme') === 'light');
  const navigate = useNavigate();
  const location = useLocation();
  const [userName, setUserName] = useState('User');

  const isEditorPage = location.pathname === '/editor';
  const isDashboardPage = location.pathname === '/dashboard';

  const checkAuth = () => {
    setIsAuthenticated(localStorage.getItem('isAuthenticated') === 'true');
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setUserName(user.name.split(' ')[0]); 
      } catch (e) {
        setUserName('User');
      }
    }
  };

  const toggleTheme = () => {
    const newTheme = !isLightMode;
    setIsLightMode(newTheme);
    localStorage.setItem('theme', newTheme ? 'light' : 'dark');
  };

  useEffect(() => {
    checkAuth();
    // Only subscribe to changes here to avoid synchronous render loop
    window.addEventListener('storage', checkAuth);
    const interval = setInterval(checkAuth, 1000);
    return () => {
      window.removeEventListener('storage', checkAuth);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (isLightMode) {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  }, [isLightMode]);

  const handleSignOut = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] px-4 py-4 pointer-events-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between glass rounded-2xl px-4 md:px-6 py-3 shadow-2xl pointer-events-auto border-white/[0.05]">
        <Link to="/">
          <Logo />
        </Link>
        
        <div className="flex items-center gap-3 md:gap-6 grow justify-end">
          {!isEditorPage && (
            <>
              <Link to="/editor" className="text-xs md:text-sm font-medium text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 md:gap-2">
                <PenTool className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary" />
                <span>Editor</span>
              </Link>

              {isAuthenticated && !isDashboardPage && (
                <Link to="/dashboard" className="text-xs md:text-sm font-medium text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 md:gap-2 border-l border-white/10 pl-4 ml-2">
                  <Layout className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary" />
                  <span>Dashboard</span>
                </Link>
              )}
            </>
          )}

          <div className="h-4 w-[1px] bg-white/10 hidden sm:block mx-1" />

          <button 
            onClick={toggleTheme}
            className="p-1.5 md:p-2 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white transition-all ml-1 md:ml-2 pointer-events-auto"
            title="Toggle theme"
          >
            {isLightMode ? <Moon className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary" /> : <Sun className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary" />}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-3 md:gap-6">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
                <User className="w-3.5 h-3.5 text-primary" />
                <span className="text-xs font-bold text-slate-200">Hi {userName}!</span>
              </div>
              <button 
                onClick={handleSignOut}
                className="text-xs md:text-sm font-medium text-slate-400 hover:text-red-400 transition-colors flex items-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 md:gap-4">
              <Link to="/auth" state={{ isLogin: true }} className="btn-primary !py-2 !px-4 md:!px-6 !text-xs md:!text-sm flex items-center gap-1.5 md:gap-2 primary-glow">
                <span>Login</span>
              </Link>
              <Link to="/auth" state={{ isLogin: false }} className="btn-primary !py-2 !px-4 md:!px-6 !text-xs md:!text-sm flex items-center gap-1.5 md:gap-2 primary-glow">
                <span>Register</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
