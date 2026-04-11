import { useState, useEffect } from 'react';
import { Mail, Lock, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const CAROUSEL_SLIDES = [
  {
    badge: 'Secure Access',
    title: 'Welcome to your authenticity workspace.',
    description: 'Continue into Vi-Notes to manage verified writing sessions, reports, and behavioral insights in one place.',
    card1: { title: 'Realtime Signal', desc: 'Track writing behavior instantly as content is produced.' },
    card2: { title: 'Explainable Risk', desc: 'Understand exactly why suspicious content is flagged.' },
  },
  {
    badge: 'Behavior First',
    title: 'Start building trusted writing verification.',
    description: 'Join Vi-Notes and access a modern authenticity platform designed for behavioral writing analysis and clear report generation.',
    card1: { title: 'Keystroke Dynamics', desc: 'Analyze unique typing rhythms to verify human authorship.' },
    card2: { title: 'Premium Dashboard', desc: 'Review identity, sessions, reports, and authenticity indicators.' },
  },
  {
    badge: 'Deep Analytics',
    title: 'Insights that go beyond the text.',
    description: 'Generate comprehensive reports that prove the authenticity of your digital work with irrefutable biometric evidence.',
    card1: { title: 'Session Replay', desc: 'Watch back typing sessions to see exactly how text was originally crafted.' },
    card2: { title: 'Exportable Proof', desc: 'Share verified certificates of authenticity with clients or educators.' },
  }
];

const AuthPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(location.state?.isLogin !== undefined ? location.state.isLogin : true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      localStorage.setItem('isAuthenticated', 'true');
      
      // If we came from a ProtectedRoute (e.g. clicking /editor), return there.
      // Otherwise, go to /dashboard.
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from);
    }, 1500);
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 flex items-center justify-center">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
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
                <div className="space-y-10">
                  <div className="space-y-6">
                    <div className="inline-flex items-center px-4 py-1.5 rounded-full border border-primary/20 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest">
                      {slide.badge}
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-white leading-[1.15] tracking-tight">
                      {slide.title}
                    </h1>
                    <p className="text-lg text-slate-400 font-secondary leading-relaxed max-w-md">
                      {slide.description}
                    </p>
                  </div>

                  <div className="space-y-4 pr-10">
                    <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
                      <div className="text-xs font-black uppercase tracking-widest text-slate-500 mb-2">
                        {slide.card1.title}
                      </div>
                      <div className="text-sm font-medium text-slate-400">
                        {slide.card1.desc}
                      </div>
                    </div>
                    <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
                      <div className="text-xs font-black uppercase tracking-widest text-slate-500 mb-2">
                        {slide.card2.title}
                      </div>
                      <div className="text-sm font-medium text-slate-400">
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
