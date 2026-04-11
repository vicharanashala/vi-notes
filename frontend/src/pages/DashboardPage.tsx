import { useState, useEffect } from 'react';
import { PenTool, History, Settings, ArrowRight, User, FileText, Zap, X, Clock, Type } from 'lucide-react';
import { Link } from 'react-router-dom';

const DashboardCard = ({ icon: Icon, title, description, to, colorClass }: { icon: any, title: string, description: string, to: string, colorClass: string }) => (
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
  const [userName, setUserName] = useState('Subject');
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSession, setSelectedSession] = useState<any>(null);
  const [modalType, setModalType] = useState<'data' | 'report' | null>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      setUserName(user.name);
    }

    const fetchSessions = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/sessions', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setSessions(data);
        }
      } catch (error) {
        console.error('Error fetching sessions:', error);
      }
    };

    fetchSessions();
  }, []);

  const openModal = (session: any, type: 'data' | 'report') => {
    setSelectedSession(session);
    setModalType(type);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setSelectedSession(null);
    setModalType(null);
    document.body.style.overflow = 'auto';
  };

  return (
    <div className="min-h-screen py-24 px-6 md:px-12 relative">
      <div className="max-w-6xl mx-auto space-y-10">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 w-fit">
              <User className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] font-black uppercase tracking-widest text-primary">Subject Profile Active</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white leading-[1.4] pb-2">
              Welcome back, <br />
              <span className="gradient-text inline-block pt-8 pb-2 -mt-8 -mb-2">{userName}</span>
            </h1>
          </div>
          
          <div className="flex flex-col gap-1 glass-card !p-3 !px-5 border-white/5">
            <div className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">Security Pulse</div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-bold text-white uppercase tracking-widest">Active Monitoring</span>
            </div>
          </div>
        </div>

        {/* Sessions / Reports Section - Clean CTA */}
        <div id="reports" className="space-y-6 pt-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8 glass-card border-primary/20 bg-primary/[0.02]">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center text-primary shadow-xl shadow-primary/10">
                <FileText className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-black text-white tracking-tight">Authorized Writing Reports</h2>
                <p className="text-sm text-slate-500 font-medium">Verify your latest biometric signatures and session history.</p>
              </div>
            </div>
            
            <Link to="/reports" className="btn-primary !px-10 flex items-center gap-3 primary-glow group">
              View All Records
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {sessions.length > 0 && (
            <div className="flex items-center gap-4 px-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-600">
              <Clock className="w-3.5 h-3.5" />
              Last Verified Session: 
              <span className="text-primary ml-1">#{sessions[0]?._id?.substring(sessions[0]._id.length - 6)}</span>
              <span className="mx-2">•</span>
              <span>{new Date(sessions[0]?.created_at).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        {/* Dashboard Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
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
            to="/reports"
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

      </div>

      {/* Modal Overlay */}
      {selectedSession && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center px-6">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={closeModal} />
          <div className="glass-card !p-0 w-full max-w-2xl relative z-10 overflow-hidden animate-in zoom-in-95 duration-300">
            {/* Modal Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  {modalType === 'data' ? <Zap className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">
                    {modalType === 'data' ? 'Biometric Keystroke Data' : 'Authorship Session Report'}
                  </h3>
                  <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                    ID: {selectedSession._id}
                  </div>
                </div>
              </div>
              <button 
                onClick={closeModal}
                className="p-2 rounded-lg hover:bg-white/5 text-slate-500 hover:text-white transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-8 max-h-[60vh] overflow-y-auto custom-scrollbar space-y-8">
              {modalType === 'data' ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Events</div>
                      <div className="text-xl font-black text-white">{selectedSession.eventCount}</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Avg Latency</div>
                      <div className="text-xl font-black text-primary">
                        {Math.round(selectedSession.keystrokeData.reduce((acc: number, curr: any) => acc + curr.duration, 0) / selectedSession.eventCount)}ms
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Keystroke Dynamics Log</h4>
                    <div className="space-y-2">
                      {selectedSession.keystrokeData.slice(0, 50).map((k: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between text-[11px] font-mono p-2 rounded-lg bg-white/[0.02] border border-white/5">
                          <span className="text-slate-600">Event #{k.id}</span>
                          <span className="text-amber-500 font-bold">{k.duration}ms</span>
                        </div>
                      ))}
                      {selectedSession.keystrokeData.length > 50 && (
                        <div className="text-center text-[10px] text-slate-600 italic py-2">
                          + {selectedSession.keystrokeData.length - 50} more events recorded
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="flex items-start gap-6">
                    <div className="flex-grow p-6 rounded-3xl bg-white/[0.03] border border-white/5 text-slate-300 leading-relaxed font-serif text-lg italic whitespace-pre-wrap">
                      "{selectedSession.textContent}"
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-center gap-3">
                      <Type className="w-5 h-5 text-primary" />
                      <div>
                        <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Word Count</div>
                        <div className="text-sm font-bold text-white">{selectedSession.wordCount} words</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-primary" />
                      <div>
                        <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Session Date</div>
                        <div className="text-sm font-bold text-white">{new Date(selectedSession.created_at).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Zap className="w-5 h-5 text-primary" />
                      <div>
                        <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Biometric Status</div>
                        <div className="text-sm font-bold text-green-500 uppercase tracking-widest">Verified Human</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-white/5 bg-white/[0.02] flex justify-end">
              <button 
                onClick={closeModal}
                className="btn-primary !py-2.5 !px-8 !rounded-xl text-xs !font-black uppercase tracking-widest primary-glow"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
