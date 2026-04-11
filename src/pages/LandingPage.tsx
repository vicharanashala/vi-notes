import type { ElementType } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Globe, Zap, Fingerprint, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

const FeatureDetail = ({ icon: Icon, title, description }: { icon: ElementType, title: string, description: string }) => (
  <div className="flex gap-4 group">
    <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center group-hover:bg-primary/10 transition-all duration-300">
      <Icon className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors" />
    </div>
    <div className="space-y-0.5">
      <h4 className="text-base font-bold text-white group-hover:text-primary transition-colors">{title}</h4>
      <p className="text-xs text-slate-400 leading-relaxed font-secondary">{description}</p>
    </div>
  </div>
);

const LandingPage = () => {
  return (
    <div className="min-h-screen relative text-slate-200">
      <div className="mesh-glow" />
      
      <main className="relative z-10">
        {/* Compact Hero Section */}
        <section className="min-h-screen flex flex-col items-center justify-center px-6 pt-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-6 max-w-4xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-md">
              <Zap className="w-3 h-3 text-primary" />
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary">Biometric Authenticity Engine</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black leading-[1.05] tracking-tight text-white">
              The Future of <br />
              <span className="gradient-text italic">Verified Writing.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-slate-400 max-w-xl mx-auto leading-relaxed font-secondary">
              Vi-Notes verifies human writing using real-time biometric signatures. Ensure authorship in the age of AI.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link to="/editor" className="btn-primary flex items-center gap-3 primary-glow group/btn px-10 text-lg">
                Get Started
                <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
              <div className="h-6 w-[1px] bg-white/10 hidden sm:block" />
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="text-xl font-black text-white leading-none">100%</div>
                  <div className="text-[9px] uppercase tracking-widest text-slate-500">Secure</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-black text-white leading-none">BIO</div>
                  <div className="text-[9px] uppercase tracking-widest text-slate-500">Metrics</div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Concise Value Section */}
        <section className="py-24 px-6 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="space-y-10">
            <h2 className="text-4xl md:text-5xl font-black text-white leading-tight">
              Beyond the <br /> <span className="text-primary">text scroll.</span>
            </h2>
            <div className="space-y-8">
              <FeatureDetail 
                icon={Fingerprint}
                title="Rhythmic Signature"
                description="Secure your profile with millisecond timing biometrics."
              />
              <FeatureDetail 
                icon={ShieldCheck}
                title="Authorship Lock"
                description="Instant detection of unnatural text construction."
              />
              <FeatureDetail 
                icon={Lock}
                title="Content Isolation"
                description="We process behavior, not content. 100% data privacy."
              />
            </div>
          </div>
          
          <div className="relative">
             <div className="absolute inset-0 bg-primary/10 blur-[80px] rounded-full" />
             <div className="relative glass rounded-[4rem] p-12 border-white/5 shadow-3xl overflow-hidden min-h-[350px] flex flex-col justify-end gap-10">
                <div className="space-y-6 w-full">
                  {[40, 75, 50, 85].map((width, i) => (
                    <div key={i} className="h-2.5 bg-white/5 rounded-full overflow-hidden">
                       <motion.div 
                         initial={{ width: 0 }}
                         whileInView={{ width: `${width}%` }}
                         className="h-full bg-gradient-to-r from-primary to-orange-400"
                       />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-end border-t border-white/5 pt-8">
                   <div className="space-y-1">
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">Signature Fidelity</div>
                      <div className="text-4xl font-black text-white tracking-tighter">98.4%</div>
                   </div>
                   <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                      <Globe className="w-8 h-8 text-primary" />
                   </div>
                </div>
                {/* Subtle Grid Overlay internal to the card */}
                <div className="absolute inset-0 grid-overlay opacity-25 pointer-events-none" />
             </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-16 px-6 border-t border-white/5 bg-background">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-10 text-[11px] font-black uppercase tracking-widest text-slate-500">
            <div className="flex items-center gap-4">
               <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white italic">V</div>
               <span className="text-lg lowercase tracking-normal text-white">vi-notes</span>
            </div>
            <div className="flex gap-10">
               <a href="#" className="hover:text-primary transition-colors">Safety</a>
               <a href="#" className="hover:text-primary transition-colors">Documentation</a>
               <a href="#" className="hover:text-primary transition-colors">Developer Portal</a>
            </div>
            <div className="text-slate-700">2026 VI-NOTES </div>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default LandingPage;
