import { useState, useEffect } from 'react';
import { Layout, FileText, Calendar, Zap, ArrowLeft, Search, Filter, Trash2, ExternalLink, X, Clock, Type } from 'lucide-react';
import { Link } from 'react-router-dom';

const ReportsPage = () => {
  const [sessions, setSessions] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSession, setSelectedSession] = useState<any>(null);
  const [modalType, setModalType] = useState<'data' | 'report' | null>(null);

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

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this session?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/sessions/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setSessions(sessions.filter(s => s._id !== id));
      } else {
        alert('Failed to delete session');
      }
    } catch (error) {
      console.error('Error deleting session:', error);
    }
  };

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

  const filteredSessions = sessions.filter(s => 
    (s._id && s._id.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (s.textContent && s.textContent.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen pt-24 pb-16 px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Breadcrumbs & Header */}
        <div className="flex flex-col gap-4">
          <Link to="/dashboard" className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500 hover:text-primary transition-colors w-fit">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-1">
              <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-[1.6]">
                Session <span className="gradient-text inline-block pt-8 pb-2 -mt-8 -mb-2">Archive</span>
              </h1>
              <p className="text-sm text-slate-500 font-medium max-w-xl">
                A complete chronological record of all biometric writing sessions and authorship verifications.
              </p>
            </div>
            
            <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-2 w-full md:w-80 focus-within:border-primary/50 transition-colors">
              <Search className="w-3.5 h-3.5 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search session..." 
                className="bg-transparent border-none outline-none text-sm text-white w-full placeholder:text-slate-600"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Table Container */}
        <div className="glass-card !p-0 overflow-hidden border-white/5 shadow-2xl">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Session ID</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Date & Time</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Biometrics</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Word Count</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Status</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSessions.map((session) => (
                  <tr key={session._id} className="border-b border-white/[0.03] hover:bg-white/[0.01] transition-colors group cursor-pointer" onClick={() => openModal(session, 'report')}>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                          <Zap className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-mono text-white font-bold">
                          #{session._id.substring(session._id.length - 8)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <span className="text-sm text-slate-200 font-bold">
                          {new Date(session.created_at).toLocaleDateString()}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">
                          {new Date(session.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-sm text-slate-300 font-medium text-center">
                        {session.eventCount} <span className="text-slate-600 text-[10px] uppercase font-black ml-1">events</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <div className="text-sm text-slate-300 font-medium">
                        {session.wordCount} <span className="text-slate-600 text-[10px] uppercase font-black ml-1 text-center">words</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-[10px] font-black uppercase tracking-widest text-green-500">
                        Verified
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={(e) => { e.stopPropagation(); openModal(session, 'data'); }}
                          className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:border-primary/50 transition-all"
                          title="View Biometric Data"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={(e) => handleDelete(e, session._id)}
                          className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-red-400 hover:border-red-500/50 transition-all"
                          title="Delete Session"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredSessions.length === 0 && (
            <div className="py-20 text-center space-y-4">
              <FileText className="w-12 h-12 text-slate-800 mx-auto" />
              <div className="text-slate-500 font-medium">No matching sessions found in your archive.</div>
            </div>
          )}
        </div>

        {/* Footer Info */}
        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-600">
          <div>Showing {filteredSessions.length} of {sessions.length} total sessions</div>
          <div className="flex items-center gap-2">
            Storage Status: <span className="text-primary">Cloud Synced</span>
          </div>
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

export default ReportsPage;
