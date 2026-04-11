import type { ElementType } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Globe, Zap, Fingerprint, Lock, Cpu, Activity, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

const FeatureCard = ({ icon: Icon, title, description }: { icon: ElementType, title: string, description: string }) => (
  <div className="flex flex-col gap-4 group p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] hover:border-primary/20 transition-all duration-500">
    <div className="w-12 h-12 rounded-xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center group-hover:bg-primary/10 group-hover:scale-110 transition-all duration-300">
      <Icon className="w-6 h-6 text-slate-400 group-hover:text-primary transition-colors" />
    </div>
    <div className="space-y-2">
      <h4 className="text-lg font-bold text-white group-hover:text-primary transition-colors">{title}</h4>
      <p className="text-xs text-slate-500 leading-relaxed font-medium">{description}</p>
    </div>
  </div>
);

const LandingPage = () => {
  return (
    <div className="min-h-screen relative text-slate-200">
      <div className="mesh-glow" />

      <main className="relative z-10">
        {/* Compact Hero Section */}
        <section className="min-h-[85vh] flex flex-col items-center justify-center px-6 pt-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-8 max-w-4xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-md">
              <Zap className="w-3 h-3 text-primary" />
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary">Authenticity Verification Platform</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-black leading-[1.2] tracking-tight text-white max-w-3xl mx-auto">
              Restore Trust in <br />
              <span className="gradient-text italic">Digital Writing.</span>
            </h1>

            <p className="text-base md:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed font-medium">
              Distinguish genuine human-written content from AI text by analyzing 
              <span className="text-white italic px-1">writing behavior</span> rather than just the final result.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-4">
              <Link to="/editor" className="btn-primary flex items-center gap-3 primary-glow group/btn px-8 py-3 text-base">
                Start Writing
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
              <div className="flex items-center gap-6 border-l border-white/10 pl-6">
                <div className="text-left">
                  <div className="text-lg font-black text-white leading-none">BIO</div>
                  <div className="text-[9px] uppercase tracking-widest text-slate-500 mt-1">Verified</div>
                </div>
                <div className="text-left">
                  <div className="text-lg font-black text-white leading-none">100%</div>
                  <div className="text-[9px] uppercase tracking-widest text-slate-500 mt-1">Privacy</div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Core Idea Section - Shifted Up */}
        <section className="py-20 px-6 max-w-6xl mx-auto border-t border-white/5 bg-black/20 backdrop-blur-3xl rounded-3xl mt-[-5vh]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl md:text-4xl font-black text-white leading-tight">
                Beyond traditional <br />
                <span className="text-primary italic">AI Detection.</span>
              </h2>
              <div className="space-y-4">
                <p className="text-sm text-slate-400 leading-relaxed">
                  Most detectors analyze the final text, which is easy to bypass. Vi-Notes examines the human signature behind the content:
                </p>
                <ul className="space-y-4">
                  {[
                    "Fluctuating typing speeds and thinking pauses",
                    "Natural patterns of edits and rewrites",
                    "Stylistic irregularities unique to human rhythm",
                    "Mismatches between behavior and content"
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-xs font-bold text-slate-300">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-glow-sm" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FeatureCard 
                icon={Activity} 
                title="Session Tracking" 
                description="Detects pauses, edits, and writing flow in real-time."
              />
              <FeatureCard 
                icon={Fingerprint} 
                title="Behavioral Analysis" 
                description="Analyzes typing rhythms and micro-behaviors."
              />
              <FeatureCard 
                icon={Cpu} 
                title="Verification Engine" 
                description="Matches writing behavior with the final content."
              />
              <FeatureCard 
                icon={FileText} 
                title="Authenticity Score" 
                description="Returns a human-authorship confidence score."
              />
            </div>
          </div>
        </section>

        {/* Privacy Section */}
        <section className="py-24 px-6 max-w-4xl mx-auto text-center space-y-12">
          <div className="space-y-4">
            <h3 className="text-2xl md:text-3xl font-black text-white">Privacy by Default</h3>
            <p className="text-sm text-slate-500 font-medium">
              We focus on metadata—timing, frequency, and structure. 
              Actual keystroke content is never stored on our servers.
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {['No Raw Keylogs', 'Encrypted Data', 'User Control', 'Session Limited'].map((item, i) => (
              <div key={i} className="space-y-2">
                <div className="text-[10px] font-black uppercase tracking-widest text-primary italic">{item}</div>
                <div className="h-0.5 w-8 bg-white/10 mx-auto" />
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 px-6 border-t border-white/5">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white italic font-black">V</div>
              <span className="text-sm font-black uppercase tracking-tight text-white">Vi-Notes</span>
            </div>
            <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest text-slate-600">
              <a href="#" className="hover:text-primary transition-colors">Safety</a>
              <a href="#" className="hover:text-primary transition-colors">Documentation</a>
              <a href="#" className="hover:text-primary transition-colors">Open Source</a>
              <span>© 2026</span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default LandingPage;
