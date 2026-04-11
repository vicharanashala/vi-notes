import type { ElementType } from 'react';
import { Layout, PenTool, History, Settings, ArrowRight, User } from 'lucide-react';
import { Link } from 'react-router-dom';

const DashboardCard = ({ icon: Icon, title, description, to, colorClass }: { icon: ElementType, title: string, description: string, to: string, colorClass: string }) => (
  <Link to={to} className="group">
    <div className="glass-card !p-8 h-full flex flex-col gap-6 relative overflow-hidden transition-all duration-500 hover:-translate-y-2 border-white/5 hover:border-primary/30">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-white/5 transition-all duration-500 group-hover:scale-110 ${colorClass}`}>
        <Icon className="w-7 h-7" />
      </div>
      <div className="space-y-2 flex-grow">
        <h3 className="text-xl font-black text-white group-hover:text-primary transition-colors">{title}</h3>
        <p className="text-sm text-slate-500 leading-relaxed font-medium">{description}</p>
      </div>
      <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-600 group-hover:text-primary transition-colors">
        Open Module
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </div>
    </div>
  </Link>
);

const DashboardPage = () => {
  return (
    <div className="min-h-screen py-32 px-6">
      <div className="max-w-7xl mx-auto space-y-12">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 w-fit">
              <User className="w-4 h-4 text-primary" />
              <span className="text-xs font-black uppercase tracking-widest text-primary">Subject Profile Active</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white">
              Welcome back to, <br />
              <span className="gradient-text italic">Vi-Notes</span>
            </h1>
          </div>

          <div className="flex gap-4">
            <div className="glass-card !p-4 flex items-center gap-4 border-white/5">
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-widest text-slate-500">Integrity Score</div>
                <div className="text-xl font-black text-white">94.2%</div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                <Layout className="w-5 h-5 text-green-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Action Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
          <DashboardCard
            icon={PenTool}
            title="Writing Editor"
            description="Access your protected workspace and continue your verified writing sessions."
            to="/editor"
            colorClass="text-primary"
          />
          <DashboardCard
            icon={History}
            title="Session History"
            description="Review past signatures and authorship reports from your local archive."
            to="#"
            colorClass="text-amber-500"
          />
          <DashboardCard
            icon={Settings}
            title="Biometric Sync"
            description="Manage your typing profile and adjust tracking sensitivity levels."
            to="#"
            colorClass="text-slate-400"
          />
        </div>

        {/* Recent Message / Status */}
        <div className="glass-card !p-6 border-white/5 bg-white/[0.02] flex items-center justify-between">
          <p className="text-sm text-slate-500 font-medium italic">
            "Your behavioral signature has been consistent for the last 4 sessions. Authentication is stable."
          </p>
          <div className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-800">
            System Status: Nominal
          </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
