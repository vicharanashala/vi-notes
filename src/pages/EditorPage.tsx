import { useState, useRef, useEffect } from 'react';
import { Maximize2, Trash2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const EditorPage = () => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) textareaRef.current.focus();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
  };

  const wordCount = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;

  return (
    <div className="min-h-screen bg-background flex flex-col pt-24 px-6 md:px-12 pb-12">
      <div className="max-w-5xl mx-auto w-full flex-grow flex flex-col gap-6">
        
        {/* Simple Header */}
        <div className="flex items-center justify-between px-2">
          <Link to="/dashboard" className="text-slate-500 hover:text-white transition-colors flex items-center gap-2 text-sm font-bold">
            <ArrowLeft className="w-4 h-4 text-primary" />
            <span>Return to Dashboard</span>
          </Link>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setText('')}
              className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-500 hover:text-red-400 transition-all"
              title="Clear text"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-500 hover:text-white transition-all" title="Fullscreen">
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Minimalist Editor Canvas - Amber Edition */}
        <div className="relative flex-grow flex flex-col bg-white/[0.02] border border-white/[0.08] rounded-[2.5rem] shadow-3xl overflow-hidden group">
          {/* Subtle Grid Background for focused feel */}
          <div className="absolute inset-0 grid-overlay opacity-[0.05] pointer-events-none" />
          
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleChange}
            placeholder="Enter your text here.."
            className="w-full h-full bg-transparent resize-none outline-none p-10 md:p-16 text-xl md:text-2xl leading-relaxed text-slate-200 placeholder:text-slate-800 font-serif relative z-10"
          />
          
          {/* Status Bar */}
          <div className="absolute bottom-10 left-10 right-10 flex items-center justify-between pointer-events-none z-20">
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-black font-mono text-slate-700 uppercase tracking-widest border border-white/5 px-3 py-1.5 rounded-full bg-black/20">
                {wordCount} Words
              </span>
            </div>
            
            <div className="text-[9px] font-black font-mono text-slate-800 uppercase tracking-[0.3em]">
               Vi-Notes Editor
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditorPage;
