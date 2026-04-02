import { AlertTriangle, CheckCircle, ShieldCheck, ShieldAlert, Activity, FileText, AlertCircle, X } from "lucide-react";
import type { AuthenticityMetrics } from "../utils/analyticsEngine";

interface Props {
  metrics: AuthenticityMetrics;
  onClose: () => void;
  theme: 'light' | 'dark';
}

export default function AuthenticityReport({ metrics, onClose, theme }: Props) {
  const isAuthentic = metrics.score >= 70;
  const isSuspicious = metrics.score < 40;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-white/10 shadow-2xl rounded-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-200 dark:border-white/10 bg-neutral-50/50 dark:bg-white/5">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${isAuthentic ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : isSuspicious ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400' : 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'}`}>
              {isAuthentic ? <ShieldCheck size={24} /> : <ShieldAlert size={24} />}
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">Authorship Authenticity Report</h2>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">Statistical analysis of writing patterns</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-white/10 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Main Score Area */}
          <div className="relative overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/5 bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-900 dark:to-neutral-800 p-8 flex items-center justify-between">
            <div className="flex-1">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2">Confidence Score</h3>
              <div className="flex items-end gap-3">
                <span className={`text-6xl font-black ${isAuthentic ? 'text-emerald-500' : isSuspicious ? 'text-rose-500' : 'text-yellow-500'}`}>
                  {metrics.score}%
                </span>
                <span className="text-lg font-medium text-neutral-500 dark:text-neutral-400 mb-2">
                  {isAuthentic ? 'High Probability Human' : isSuspicious ? 'Suspicious / AI-Generated' : 'Inconclusive'}
                </span>
              </div>
            </div>
            {/* Progress Circle Visual */}
            <div className="w-32 h-32 relative flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" className="stroke-current text-neutral-200 dark:text-white/5" strokeWidth="8" fill="none" />
                <circle cx="50" cy="50" r="40" className={`stroke-current ${isAuthentic ? 'text-emerald-500' : isSuspicious ? 'text-rose-500' : 'text-yellow-500'} drop-shadow-[0_0_8px_rgba(0,0,0,0.5)]`} strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray="251.2" strokeDashoffset={251.2 - (251.2 * metrics.score) / 100} style={{ transition: 'stroke-dashoffset 1s ease-out' }} />
              </svg>
              <div className={`absolute inset-0 flex items-center justify-center ${isAuthentic ? 'text-emerald-500' : isSuspicious ? 'text-rose-500' : 'text-yellow-500'}`}>
                {isAuthentic ? <CheckCircle size={32} /> : <AlertTriangle size={32} />}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Keyboard Rhythms Profile */}
            <div className="p-5 rounded-2xl border border-neutral-200 dark:border-white/5 bg-white dark:bg-neutral-800/50">
              <div className="flex items-center gap-2 mb-4">
                <Activity size={18} className="text-indigo-500 dark:text-indigo-400" />
                <h3 className="font-semibold text-neutral-900 dark:text-white">Keyboard Monitoring</h3>
              </div>
              <ul className="space-y-4">
                <li className="flex flex-col">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-neutral-600 dark:text-neutral-400">Typing Variance</span>
                    <span className="font-medium text-neutral-900 dark:text-white">{Math.min(100, Math.round(metrics.typingVariance / 50))}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-neutral-100 dark:bg-neutral-800 relative overflow-hidden">
                    <div className="absolute top-0 left-0 h-full rounded-full bg-indigo-500" style={{ width: `${Math.min(100, (metrics.typingVariance / 1000) * 100)}%` }} />
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">{metrics.typingVariance > 500 ? 'Natural variation detected' : 'Unusually rhythmic / uniform'}</p>
                </li>
                <li className="flex flex-col">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-neutral-600 dark:text-neutral-400">Corrections (Deletions)</span>
                    <span className="font-medium text-neutral-900 dark:text-white">{(metrics.deletionsRatio * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-neutral-100 dark:bg-neutral-800 relative overflow-hidden">
                    <div className={`absolute top-0 left-0 h-full rounded-full ${metrics.deletionsRatio > 0.01 ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ width: `${Math.min(100, metrics.deletionsRatio * 1000)}%` }} />
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">{metrics.deletionsRatio > 0.01 ? 'Normal re-thinking patterns' : 'Abnormally perfect execution'}</p>
                </li>
              </ul>
            </div>

            {/* Linguistic Patterns */}
            <div className="p-5 rounded-2xl border border-neutral-200 dark:border-white/5 bg-white dark:bg-neutral-800/50">
              <div className="flex items-center gap-2 mb-4">
                <FileText size={18} className="text-blue-500 dark:text-blue-400" />
                <h3 className="font-semibold text-neutral-900 dark:text-white">Linguistic Analysis</h3>
              </div>
              <ul className="space-y-4">
                <li className="flex flex-col">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-neutral-600 dark:text-neutral-400">Vocabulary Diversity</span>
                    <span className="font-medium text-neutral-900 dark:text-white">{(metrics.vocabularyDiversity * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-neutral-100 dark:bg-neutral-800 relative overflow-hidden">
                    <div className="absolute top-0 left-0 h-full rounded-full bg-blue-500" style={{ width: `${metrics.vocabularyDiversity * 100}%` }} />
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">Unique vs total word count</p>
                </li>
                <li className="flex flex-col">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-neutral-600 dark:text-neutral-400">Sentence Length Flow</span>
                    <span className="font-medium text-neutral-900 dark:text-white">var={metrics.sentenceLengthVariance.toFixed(1)}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-neutral-100 dark:bg-neutral-800 relative overflow-hidden">
                    <div className="absolute top-0 left-0 h-full rounded-full bg-blue-400" style={{ width: `${Math.min(100, metrics.sentenceLengthVariance * 10)}%` }} />
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">{metrics.sentenceLengthVariance > 2 ? 'Natural structure variance' : 'Mechanical consistency'}</p>
                </li>
              </ul>
            </div>
          </div>

          {/* Suspicious Patterns Area */}
          {metrics.suspiciousPatterns.length > 0 && (
            <div className="p-5 rounded-2xl border border-rose-200 dark:border-rose-500/20 bg-rose-50 dark:bg-rose-500/5">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle size={18} className="text-rose-500 dark:text-rose-400" />
                <h3 className="font-semibold text-rose-700 dark:text-rose-400">Suspicious Indicators Flagged</h3>
              </div>
              <ul className="list-disc pl-5 space-y-1">
                {metrics.suspiciousPatterns.map((pattern, i) => (
                  <li key={i} className="text-sm text-rose-600 dark:text-rose-300/80">{pattern}</li>
                ))}
              </ul>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
