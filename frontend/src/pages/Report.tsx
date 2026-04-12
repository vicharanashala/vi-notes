import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import client from '../api/client';
import type { Session } from '../types/session.types';

const VERDICT_CONFIG: Record<string, { label: string; color: string; bg: string; border: string; icon: string; desc: string }> = {
  HUMAN:            { label: 'Human Authored',    color: 'var(--emerald)', bg: 'var(--emerald-dim)', border: 'rgba(16,217,134,0.25)', icon: '✓', desc: 'Strong evidence of genuine human authorship detected.' },
  AI_SUSPECTED:     { label: 'AI Suspected',       color: 'var(--rose)',    bg: 'var(--rose-dim)',    border: 'rgba(244,63,94,0.25)',  icon: '✗', desc: 'Multiple signals consistent with AI-generated or pasted content.' },
  MIXED:            { label: 'Mixed Signals',      color: 'var(--gold)',    bg: 'var(--gold-dim)',    border: 'rgba(240,165,0,0.25)',  icon: '~', desc: 'Inconclusive — some human signals with suspicious anomalies.' },
  INSUFFICIENT_DATA:{ label: 'Insufficient Data',  color: 'var(--ink-2)',   bg: 'var(--raised)',      border: 'var(--border-soft)',    icon: '?', desc: 'Not enough data for a confident assessment.' },
};

const SEVERITY_COLOR: Record<string, string> = {
  CRITICAL: 'var(--rose)',
  HIGH:     'var(--gold)',
  MEDIUM:   'var(--violet)',
  LOW:      'var(--teal)',
};

const ScoreBar = ({ label, value, color }: { label: string; value: number; color: string }) => (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.75rem' }}>
      <span style={{ color: 'var(--ink-2)', fontWeight: 500 }}>{label}</span>
      <span style={{ fontFamily: 'var(--font-mono)', color, fontWeight: 600 }}>{Math.round(value)}</span>
    </div>
    <div style={{ height: 6, background: 'var(--float)', borderRadius: 3, overflow: 'hidden' }}>
      <div style={{
        height: '100%', width: `${value}%`, background: color,
        borderRadius: 3, transition: 'width 1s ease',
        boxShadow: `0 0 8px ${color}60`,
      }} />
    </div>
  </div>
);

const StatPill = ({ label, value }: { label: string; value: string | number }) => (
  <div style={{
    padding: '14px 16px', borderRadius: 'var(--r-md)',
    background: 'var(--raised)', border: '1px solid var(--border-faint)',
  }}>
    <div style={{ fontSize: '0.62rem', fontFamily: 'var(--font-mono)', color: 'var(--ink-3)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>{label}</div>
    <div style={{ fontSize: '1.1rem', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--ink)', letterSpacing: '-0.02em' }}>{value}</div>
  </div>
);

const BigScore = ({ score, verdict }: { score: number; verdict: string }) => {
  const cfg = VERDICT_CONFIG[verdict] || VERDICT_CONFIG.INSUFFICIENT_DATA;
  const circumference = 2 * Math.PI * 52;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div style={{ position: 'relative', width: 140, height: 140 }}>
        <svg width="140" height="140" viewBox="0 0 140 140" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="70" cy="70" r="52" fill="none" stroke="var(--float)" strokeWidth="10" />
          <circle
            cx="70" cy="70" r="52" fill="none"
            stroke={cfg.color} strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)', filter: `drop-shadow(0 0 8px ${cfg.color}60)` }}
          />
        </svg>
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: cfg.color, lineHeight: 1, letterSpacing: '-0.04em' }}>
            {Math.round(score)}
          </div>
          <div style={{ fontSize: '0.6rem', color: 'var(--ink-3)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', marginTop: 2 }}>/ 100</div>
        </div>
      </div>
      <div style={{
        fontSize: '0.72rem', fontFamily: 'var(--font-mono)',
        color: cfg.color,
        background: cfg.bg, border: `1px solid ${cfg.border}`,
        padding: '4px 12px', borderRadius: 'var(--r-full)', letterSpacing: '0.06em',
      }}>
        {cfg.label}
      </div>
    </div>
  );
};

export const Report = () => {
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [analysing, setAnalysing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    client.get(`/sessions/${id}`)
      .then(r => setSession(r.data.session))
      .catch(() => setError('Session not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const triggerAnalysis = async () => {
    if (!session) return;
    setAnalysing(true);
    try {
      await client.post(`/analysis/sessions/${id}/analyse`);
      const { data } = await client.get(`/sessions/${id}`);
      setSession(data.session);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Analysis failed');
    } finally { setAnalysing(false); }
  };

  if (loading) return (
    <div className="page" style={{ paddingTop: 56, background: 'var(--void)' }}>
      <Navbar />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, minHeight: '80vh', flexDirection: 'column', gap: 16 }}>
        <div style={{ width: 32, height: 32, border: '2px solid var(--border-soft)', borderTopColor: 'var(--teal)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
        <div style={{ color: 'var(--ink-3)', fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}>Loading report…</div>
      </div>
    </div>
  );

  if (error || !session) return (
    <div className="page" style={{ paddingTop: 56, background: 'var(--void)' }}>
      <Navbar />
      <div style={{ maxWidth: 560, margin: '80px auto', textAlign: 'center', padding: '0 2rem' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: 16 }}>⚠️</div>
        <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 8 }}>{error || 'Session not found'}</div>
        <Link to="/dashboard" style={{ color: 'var(--teal)', fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>← Back to dashboard</Link>
      </div>
    </div>
  );

  const analysis = session.analysis;
  const vcfg = VERDICT_CONFIG[analysis?.verdict || 'INSUFFICIENT_DATA'];
  const meta = session.metadata;

  return (
    <div className="page" style={{ paddingTop: 56, background: 'var(--void)' }}>
      <Navbar />

      {/* Header stripe */}
      <div style={{
        borderBottom: '1px solid var(--border-faint)',
        background: 'var(--deep)',
        padding: '28px 2rem 24px',
      }}>
        <div style={{ maxWidth: 1060, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontSize: '0.72rem', color: 'var(--ink-3)', fontFamily: 'var(--font-mono)' }}>
            <Link to="/dashboard" style={{ color: 'var(--ink-3)' }}>dashboard</Link>
            <span>/</span>
            <span style={{ color: 'var(--ink-2)' }}>{session.title || 'Untitled Session'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
            <div>
              <h1 style={{ fontSize: '1.7rem', fontWeight: 700, letterSpacing: '-0.03em', marginBottom: 6 }}>
                {session.title || 'Untitled Session'}
              </h1>
              <div style={{ display: 'flex', gap: 14, fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--ink-3)', flexWrap: 'wrap' }}>
                <span>{new Date(session.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                <span>·</span>
                <span>{meta?.totalWords ?? 0} words</span>
                <span>·</span>
                <span style={{ color: session.status === 'ANALYSED' ? 'var(--teal)' : 'var(--gold)' }}>{session.status}</span>
              </div>
            </div>
            {analysis && <BigScore score={analysis.authenticityScore} verdict={analysis.verdict} />}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1060, margin: '0 auto', padding: '36px 2rem' }}>

        {/* Verdict banner */}
        {analysis ? (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 20,
            padding: '24px 28px', borderRadius: 'var(--r-xl)',
            background: vcfg.bg, border: `1px solid ${vcfg.border}`,
            marginBottom: 36, animation: 'fadeUp 0.5s ease',
            flexWrap: 'wrap', gap: 20,
          }}>
            <div style={{
              width: 48, height: 48, borderRadius: '50%',
              background: `${vcfg.color}18`, border: `2px solid ${vcfg.color}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.2rem', color: vcfg.color, fontWeight: 800, flexShrink: 0,
              boxShadow: `0 0 20px ${vcfg.color}30`,
            }}>{vcfg.icon}</div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontWeight: 700, fontSize: '1.1rem', color: vcfg.color, marginBottom: 4 }}>{vcfg.label}</div>
              <div style={{ fontSize: '0.83rem', color: 'var(--ink-2)', lineHeight: 1.5 }}>{vcfg.desc}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--ink-3)', fontFamily: 'var(--font-mono)', marginTop: 6 }}>
                Confidence: {Math.round(analysis.confidence * 100)}% · {analysis.flags.length} flag{analysis.flags.length !== 1 ? 's' : ''} detected
                {(analysis as any).rawScore !== undefined && <> · Raw: {(analysis as any).rawScore}</>}
                {(analysis as any).flagPenalty !== undefined && <> · Penalty: -{(analysis as any).flagPenalty}</>}
              </div>
            </div>
            {/* Score breakdown */}
            <div style={{
              display: 'flex', gap: 20,
              background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--r-md)',
              padding: '14px 20px', flexShrink: 0,
            }}>
              {[
                { label: 'Behavioral', val: analysis.behavioralScore, color: 'var(--teal)' },
                { label: 'Textual', val: analysis.textualScore, color: 'var(--violet)' },
                { label: 'Overall', val: analysis.authenticityScore, color: vcfg.color },
              ].map(({ label, val, color }) => (
                <div key={label} style={{ textAlign: 'center', minWidth: 56 }}>
                  <div style={{ fontSize: '0.6rem', color: 'var(--ink-3)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', marginBottom: 4, textTransform: 'uppercase' }}>{label}</div>
                  <div style={{ fontSize: '1.4rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color, letterSpacing: '-0.04em' }}>{Math.round(val)}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{
            padding: '40px', borderRadius: 'var(--r-xl)',
            background: 'var(--surface)', border: '1px dashed var(--border-soft)',
            textAlign: 'center', marginBottom: 36, animation: 'fadeUp 0.5s ease',
          }}>
            <div style={{ fontSize: '2rem', marginBottom: 12 }}>🔬</div>
            <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: 8 }}>
              {(meta?.totalWords ?? 0) < 20 ? 'Write at least 20 words to enable analysis' : 'Ready for analysis'}
            </div>
            <div style={{ color: 'var(--ink-3)', fontSize: '0.85rem', marginBottom: 24 }}>
              {(meta?.totalWords ?? 0) >= 20 ? `This session (${meta?.totalWords} words) is ready to be analysed.` : `${meta?.totalWords ?? 0} / 20 words`}
            </div>
            <button
              onClick={triggerAnalysis}
              disabled={analysing || (meta?.totalWords ?? 0) < 20}
              style={{
                padding: '11px 32px', borderRadius: 'var(--r-md)',
                background: (meta?.totalWords ?? 0) >= 20 ? 'var(--teal)' : 'var(--raised)',
                color: (meta?.totalWords ?? 0) >= 20 ? '#000' : 'var(--ink-3)',
                fontWeight: 700, fontSize: '0.9rem',
                display: 'inline-flex', alignItems: 'center', gap: 8,
                boxShadow: (meta?.totalWords ?? 0) >= 20 ? '0 0 24px rgba(0,229,195,0.3)' : 'none',
              }}
            >
              {analysing ? (
                <>
                  <span style={{ width: 14, height: 14, border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#000', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                  Analysing…
                </>
              ) : '⚡ Run analysis'}
            </button>
          </div>
        )}

        {/* Score bars */}
        {analysis && (
          <div style={{
            padding: '24px 28px', borderRadius: 'var(--r-lg)',
            background: 'var(--surface)', border: '1px solid var(--border-faint)',
            marginBottom: 24, animation: 'fadeUp 0.5s ease 0.1s both',
          }}>
            <div style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: 'var(--ink-3)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 20 }}>Score breakdown</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <ScoreBar label="Behavioral authenticity" value={analysis.behavioralScore} color="var(--teal)" />
              <ScoreBar label="Textual authenticity" value={analysis.textualScore} color="var(--violet)" />
              <ScoreBar label="Overall authenticity" value={analysis.authenticityScore} color={vcfg.color} />
            </div>
          </div>
        )}

        {/* Session stats */}
        {meta && (
          <div style={{ marginBottom: 24, animation: 'fadeUp 0.5s ease 0.15s both' }}>
            <div style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: 'var(--ink-3)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14 }}>Session statistics</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
              <StatPill label="Words" value={meta.totalWords} />
              <StatPill label="Keystrokes" value={meta.totalKeystrokes} />
              <StatPill label="Avg speed" value={`${meta.avgTypingSpeed} WPM`} />
              <StatPill label="Backspaces" value={meta.backspaceCount} />
              <StatPill label="Pastes" value={meta.pasteCount} />
              <StatPill label="Pauses" value={meta.pauseSegments?.length ?? 0} />
              <StatPill label="Avg dwell" value={`${meta.avgDwellTime}ms`} />
              <StatPill label="Avg flight" value={`${meta.avgFlightTime}ms`} />
            </div>
          </div>
        )}

        {/* Flags */}
        {analysis && (
          <div style={{ animation: 'fadeUp 0.5s ease 0.2s both' }}>
            <div style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: 'var(--ink-3)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14 }}>
              Detected flags ({analysis.flags.length})
            </div>

            {analysis.flags.length === 0 ? (
              <div style={{
                padding: '28px', borderRadius: 'var(--r-lg)',
                background: 'var(--emerald-dim)', border: '1px solid rgba(16,217,134,0.2)',
                display: 'flex', alignItems: 'center', gap: 16,
              }}>
                <span style={{ fontSize: '1.6rem' }}>✅</span>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--emerald)', marginBottom: 3 }}>No suspicious patterns detected</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-2)' }}>All behavioral and textual signals fall within normal human writing ranges.</div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {analysis.flags.map((flag, i) => {
                  const color = SEVERITY_COLOR[flag.severity] || 'var(--ink-2)';
                  return (
                    <div key={i} style={{
                      padding: '18px 20px', borderRadius: 'var(--r-md)',
                      background: 'var(--surface)',
                      border: `1px solid ${color}25`,
                      borderLeft: `3px solid ${color}`,
                      animation: `fadeUp 0.4s ease ${i * 0.05}s both`,
                      display: 'flex', gap: 16, flexWrap: 'wrap',
                    }}>
                      <div style={{ flexShrink: 0 }}>
                        <span style={{
                          fontSize: '0.6rem', fontFamily: 'var(--font-mono)',
                          color, background: `${color}15`,
                          border: `1px solid ${color}30`,
                          padding: '2px 8px', borderRadius: 'var(--r-full)',
                          letterSpacing: '0.06em', fontWeight: 600,
                        }}>{flag.severity}</span>
                      </div>
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 4, color: 'var(--ink)' }}>
                          {flag.type.replace(/_/g, ' ')}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--ink-2)', lineHeight: 1.6 }}>{flag.description}</div>
                        {flag.evidence && Object.keys(flag.evidence).length > 0 && (
                          <div style={{
                            marginTop: 8, fontSize: '0.68rem', fontFamily: 'var(--font-mono)',
                            color: 'var(--ink-3)', background: 'var(--raised)',
                            padding: '6px 10px', borderRadius: 'var(--r-sm)',
                            border: '1px solid var(--border-faint)',
                          }}>
                            {Object.entries(flag.evidence).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join(' · ')}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Bottom nav */}
        <div style={{ marginTop: 48, paddingTop: 24, borderTop: '1px solid var(--border-faint)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/dashboard" style={{ color: 'var(--ink-3)', fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}>← Dashboard</Link>
          <Link to="/editor" style={{
            padding: '9px 22px', borderRadius: 'var(--r-md)',
            background: 'var(--teal)', color: '#000',
            fontSize: '0.82rem', fontWeight: 700,
            boxShadow: '0 0 20px rgba(0,229,195,0.25)',
          }}>+ New session</Link>
        </div>
      </div>
    </div>
  );
};
