import { useState, useRef, useEffect } from 'react';
import { Minimize2, Maximize2, Trash2, ArrowLeft, Save, Check } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const EditorPage = () => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const navigate = useNavigate();

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Focus: record basic keystroke timing information without storing typed characters
  const activeKeys = useRef<{ [key: string]: number }>({});
  // Live display state
  const [keystrokeData, setKeystrokeData] = useState<{ id: number; downTime: number; upTime: number; duration: number }[]>([]);
  const keySequenceId = useRef(0);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!activeKeys.current[e.code]) {
      activeKeys.current[e.code] = Date.now();
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const downTime = activeKeys.current[e.code];
    if (downTime) {
      const upTime = Date.now();
      const currentId = keySequenceId.current++;

      setKeystrokeData(prev => [...prev, {
        id: currentId,
        downTime,
        upTime,
        duration: upTime - downTime,
      }]);

      delete activeKeys.current[e.code];
    }
  };

  useEffect(() => {
    if (textareaRef.current) textareaRef.current.focus();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    setIsSaved(false);
  };

  const wordCount = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;

  const handleSave = async () => {
    if (text.trim() === '' && keystrokeData.length === 0) return;
    
    setIsSaving(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          textContent: text,
          keystrokeData: keystrokeData,
          wordCount: wordCount,
          eventCount: keystrokeData.length
        })
      });

      if (response.ok) {
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
      }
    } catch (error) {
      console.error('Save failed:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col pt-24 px-6 md:px-12 pb-12">
      <div className="max-w-5xl mx-auto w-full flex-grow flex flex-col gap-6">

        <div className="flex items-center justify-between px-2">
          <Link to="/dashboard" className="text-slate-500 hover:text-white transition-colors flex items-center gap-2 text-sm font-bold">
            <ArrowLeft className="w-4 h-4 text-primary" />
            <span>Return to Dashboard</span>
          </Link>
          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={isSaving || (text.trim() === '' && keystrokeData.length === 0)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                isSaved 
                  ? 'bg-green-500/10 border border-green-500/20 text-green-400' 
                  : 'bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isSaving ? (
                <div className="w-3 h-3 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              ) : isSaved ? (
                <Check className="w-3 h-3" />
              ) : (
                <Save className="w-3 h-3" />
              )}
              <span>{isSaved ? 'Saved' : 'Save Session'}</span>
            </button>
            <button
              onClick={() => {
                if (window.confirm('Clear all text and data?')) {
                  setText('');
                  setKeystrokeData([]);
                  keySequenceId.current = 0;
                }
              }}
              className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-500 hover:text-red-400 transition-all"
              title="Clear text"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={toggleFullscreen}
              className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-500 hover:text-white transition-all"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Main Content Layout */}
        <div className="flex flex-col lg:flex-row gap-6 flex-grow min-h-0">
          {/* Minimalist Editor Canvas - Amber Edition */}
          <div className="relative flex-grow flex flex-col bg-white/[0.02] border border-white/[0.08] rounded-[2.5rem] shadow-3xl overflow-hidden group">
            <div className="absolute inset-0 grid-overlay opacity-[0.05] pointer-events-none" />

            <textarea
              ref={textareaRef}
              value={text}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
              placeholder="Enter your text here.."
              className="w-full h-full bg-transparent resize-none outline-none p-10 md:p-16 text-xl md:text-2xl leading-relaxed text-slate-200 placeholder:text-slate-800 font-serif relative z-10"
            />

            {/* Status Bar */}
            <div className="absolute bottom-10 left-10 right-10 flex items-center justify-between pointer-events-none z-20">
              <div className="flex items-center gap-4">
                <span className="text-[10px] font-black font-mono text-slate-700 uppercase tracking-widest border border-white/5 px-3 py-1.5 rounded-full bg-black/20">
                  {wordCount} Words
                </span>
                {isSaved && (
                  <span className="text-[9px] font-bold text-green-500 uppercase tracking-widest animate-pulse">
                    Cloud Synced
                  </span>
                )}
              </div>

              <div className="text-[9px] font-black font-mono text-slate-800 uppercase tracking-[0.3em]">
                Vi-Notes Editor
              </div>
            </div>
          </div>

          {/* Keystroke Log Panel */}
          <div className="w-full lg:w-80 flex-shrink-0 bg-white/[0.02] border border-white/[0.08] rounded-[2.5rem] p-6 flex flex-col overflow-hidden max-h-[300px] lg:max-h-none">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-black uppercase tracking-widest text-primary">Biometric Log</h3>
              <span className="text-[10px] text-slate-500 font-mono">{keystrokeData.length} events</span>
            </div>
            <div className="flex-grow overflow-y-auto space-y-2 pr-2 custom-scrollbar">
              {keystrokeData.slice().reverse().map(data => (
                <div key={data.id} className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
                  <div className="text-[10px] font-mono text-slate-400">ID: {data.id}</div>
                  <div className="text-xs font-bold text-amber-400">{data.duration}ms</div>
                </div>
              ))}
              {keystrokeData.length === 0 && (
                <div className="text-xs text-slate-500 text-center mt-10 italic">
                  Start typing to see signature...
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditorPage;
