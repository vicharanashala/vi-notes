import type { ElementType } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Globe, Zap, Fingerprint, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

const FeatureDetail = ({ icon: Icon, title, description }: { icon: ElementType, title: string, description: string }) => (
  <div className="flex flex-col items-center text-center gap-5 group p-8 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] hover:border-primary/20 transition-all duration-500">
    <div className="flex-shrink-0 w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center group-hover:bg-primary/10 group-hover:scale-110 transition-all duration-300">
      <Icon className="w-8 h-8 text-slate-400 group-hover:text-primary transition-colors" />
    </div>
    <div className="space-y-3">
      <h4 className="text-xl font-bold text-white group-hover:text-primary transition-colors">{title}</h4>
      <p className="text-sm text-slate-400 leading-relaxed font-secondary">{description}</p>
    </div>
  </div>
);

const LandingPage = () => {
  return (
    <div className="min-h-screen relative text-slate-200">
      <div className="mesh-glow" />

      <main className="relative z-10">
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

        <section className="py-32 px-6 max-w-6xl mx-auto flex flex-col items-center justify-center gap-16">
          <div className="text-center space-y-4 max-w-3xl">
            <h2 className="text-4xl md:text-6xl font-black text-white leading-tight">
              Beyond the <br className="md:hidden" /> <span className="text-primary">text scroll.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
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
