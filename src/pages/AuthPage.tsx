import { useState, useEffect } from 'react';
import { Mail, Lock, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const CAROUSEL_SLIDES = [
  {
    badge: 'Behavioral Signal',
    title: 'Verify human authorship through rhythm.',
    description: 'Vi-Notes examines typing speeds, thinking pauses, and writing flow to distinguish human behavior from artificial input.',
    card1: { title: 'Pause Patterns', desc: 'Detection of natural pauses across sentences and paragraphs.' },
    card2: { title: 'Typing Flux', desc: 'Monitors micro-behaviors around punctuation and edits.' },
  },
  {
    badge: 'Linguistic Logic',
    title: 'Linguistic patterns that prove identity.',
    description: 'Identify inconsistencies in vocabulary diversity and sentence structure styles that often flag AI-generated text.',
    card1: { title: 'Style Match', desc: 'Verification of writing style consistency throughout the session.' },
    card2: { title: 'Natural Flux', desc: 'Detects irregularities common in genuine human exploration.' },
  },
  {
    badge: 'Privacy First',
    title: 'Your content stays private. Always.',
    description: 'Our authenticity engine processes timing and behavioral metadata only. No raw keystroke content is ever stored.',
    card1: { title: 'No Keylogs', desc: 'Only timing, frequency, and structure is captured for analysis.' },
    card2: { title: 'Control', desc: 'Data is encrypted and monitoring is limited to active sessions.' },
  }
];

const AuthPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(location.state?.isLogin !== undefined ? location.state.isLogin : true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<string | null>(null);

  useEffect(() => {
    if (location.state?.isLogin !== undefined) {
      setIsLogin(location.state.isLogin);
    }
  }, [location.state?.isLogin]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuggestion(null);
    
    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message);
        if (data.suggestion) setSuggestion(data.suggestion);
        setIsLoading(false);
        return;
      }

      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from);
    } catch (err) {
      setError('Connection failed. Is the server running?');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-8 px-6 flex items-center justify-center">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left Side Info Carousel */}
        <div className="order-2 lg:order-1 relative">
          <div className="grid">
            {CAROUSEL_SLIDES.map((slide, idx) => (
              <div 
                key={idx} 
                style={{ gridArea: '1 / 1' }} 
                className={`transition-all duration-700 ease-in-out ${
                  currentSlide === idx 
                    ? 'opacity-100 translate-y-0 pointer-events-auto' 
                    : 'opacity-0 translate-y-4 pointer-events-none'
                }`}
              >
                <div className="space-y-8">
                  <div className="space-y-4">
                    <div className="inline-flex items-center px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-[9px] font-black uppercase tracking-widest">
                      {slide.badge}
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black text-white leading-[1.2] tracking-tight">
                      {slide.title}
                    </h1>
                    <p className="text-base text-slate-400 font-secondary leading-relaxed max-w-sm">
                      {slide.description}
                    </p>
                  </div>

                  <div className="space-y-3 pr-8">
                    <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">
                        {slide.card1.title}
                      </div>
                      <div className="text-xs font-medium text-slate-400">
                        {slide.card1.desc}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">
                        {slide.card2.title}
                      </div>
                      <div className="text-xs font-medium text-slate-400">
                        {slide.card2.desc}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Carousel Indicators */}
          <div className="flex gap-3 mt-10">
            {CAROUSEL_SLIDES.map((_, idx) => (
              <button 
                key={idx} 
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  currentSlide === idx ? 'w-8 bg-primary' : 'w-2 bg-white/20 hover:bg-white/40'
                }`} 
              />
            ))}
          </div>
        </div>

        {/* Right Side Form */}
        <div className="order-1 lg:order-2 relative">
          {/* Background Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="glass-card !p-8 md:!p-12 space-y-8 relative z-10 w-full max-w-md mx-auto lg:mx-0 lg:ml-auto">
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-white tracking-tight">
                {isLogin ? 'Welcome back' : 'Create account'}
              </h2>
              <p className="text-sm text-slate-400 font-medium">
                {isLogin 
                  ? 'Login to continue with Vi-Notes.'
                  : 'Join Vi-Notes to verify authentic writing.'}
              </p>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center justify-between">
                  <span>{error}</span>
                  {suggestion && (
                    <button 
                      onClick={() => setIsLogin(false)}
                      className="text-xs font-bold uppercase tracking-wider text-primary hover:underline"
                    >
                      {suggestion}
                    </button>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLogin && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 pl-1">Name</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-primary transition-colors" />
                    <input
                      type="text"
                      required
                      placeholder="Enter your name"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-primary/50 transition-all text-slate-200 placeholder:text-slate-600 font-medium text-sm"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 pl-1">Email</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-primary transition-colors" />
                  <input
                    type="email"
                    required
                    placeholder="Enter your email"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-primary/50 transition-all text-slate-200 placeholder:text-slate-600 font-medium text-sm"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 pl-1">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-primary transition-colors" />
                  <input
                    type="password"
                    required
                    placeholder="Enter your password"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-primary/50 transition-all text-slate-200 placeholder:text-slate-600 font-medium text-sm"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
              </div>

              <div className="pt-2">
                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="btn-primary w-full !rounded-xl py-3.5 flex items-center justify-center gap-2 group primary-glow text-sm"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <span>{isLogin ? 'Login' : 'Register'}</span>
                  )}
                </button>
              </div>
            </form>

            <div className="text-center text-sm text-slate-400 font-medium pt-2">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setFormData({ name: '', email: '', password: '' });
                  setError(null);
                  setSuggestion(null);
                }}
                className="text-primary hover:text-amber-400 transition-colors font-bold"
              >
                {isLogin ? 'Register' : 'Login'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
