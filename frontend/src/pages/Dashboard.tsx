import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import client from '../api/client';
import type { Session } from '../types/session.types';

const VerdictBadge = ({ verdict }: { verdict?: string }) => {
  const cfg: Record<string, { color: string; bg: string; border: string; label: string }> = {
    HUMAN:            { color: 'var(--emerald)', bg: 'var(--emerald-dim)', border: 'rgba(16,217,134,0.25)', label: 'Human' },
    AI_SUSPECTED:     { color: 'var(--rose)',    bg: 'var(--rose-dim)',    border: 'rgba(244,63,94,0.25)',  label: 'AI Suspected' },
    MIXED:            { color: 'var(--gold)',    bg: 'var(--gold-dim)',    border: 'rgba(240,165,0,0.25)',  label: 'Mixed' },
    INSUFFICIENT_DATA:{ color: 'var(--ink-3)',   bg: 'var(--raised)',      border: 'var(--border-faint)',   label: 'Pending' },
  };
  const v = verdict || 'INSUFFICIENT_DATA';
  const c = cfg[v] || cfg.INSUFFICIENT_DATA;
  return (
    <span style={{
      fontSize: '0.65rem', padding: '3px 9px', borderRadius: 'var(--r-full)',
      fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', fontWeight: 500,
      color: c.color, background: c.bg, border: `1px solid ${c.border}`,
      whiteSpace: 'nowrap',
    }}>{c.label}</span>
  );
};

const ScorePill = ({ score }: { score: number }) => {
  const color = score >= 72 ? 'var(--emerald)' : score >= 42 ? 'var(--gold)' : 'var(--rose)';
  return (
    <div style={{
      width: 40, height: 40, borderRadius: '50%',
      border: `2px solid ${color}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 600,
      color, background: `${color}10`, flexShrink: 0,
    }}>
      {Math.round(score)}
    </div>
  );
};

const StatCard = ({ label, value, sub, accent }: { label: string; value: string | number; sub?: string; accent?: string }) => (
  <div style={{
    padding: '22px 20px',
    borderRadius: 'var(--r-lg)',
    background: 'var(--surface)',
    border: '1px solid var(--border-faint)',
    position: 'relative', overflow: 'hidden',
  }}>
    <div style={{
      position: 'absolute', top: 0, right: 0, width: 60, height: 60,
      background: `radial-gradient(circle at 100% 0%, ${accent || 'var(--teal)'}18 0%, transparent 70%)`,
    }} />
    <div style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: 'var(--ink-3)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>{label}</div>
    <div style={{ fontSize: '1.9rem', fontFamily: 'var(--font-mono)', fontWeight: 600, color: accent || 'var(--teal)', letterSpacing: '-0.04em', lineHeight: 1 }}>{value}</div>
    {sub && <div style={{ fontSize: '0.72rem', color: 'var(--ink-3)', marginTop: 6 }}>{sub}</div>}
  </div>
);

export const Dashboard = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/sessions?limit=20').then(r => setSessions(r.data.sessions)).finally(() => setLoading(false));
  }, []);

  const analysed = sessions.filter(s => s.status === 'ANALYSED');
  const avgScore = analysed.length
    ? Math.round(analysed.reduce((sum, s) => sum + (s.analysis?.authenticityScore ?? 0), 0) / analysed.length)
    : null;
  const humanCount = sessions.filter(s => s.analysis?.verdict === 'HUMAN').length;

  return (
    <div className="page" style={{ paddingTop: 56, background: 'var(--void)' }}>
      <Navbar />

      {/* Header stripe */}
      <div style={{
        borderBottom: '1px solid var(--border-faint)',
        background: 'var(--deep)',
        padding: '32px 2rem 28px',
      }}>
        <div style={{ maxWidth: 1140, margin: '0 auto', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: 'var(--teal)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>
              Dashboard
            </div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 700, letterSpacing: '-0.03em' }}>
              {user?.displayName}
            </h1>
            <p style={{ color: 'var(--ink-3)', fontSize: '0.82rem', marginTop: 4, fontFamily: 'var(--font-mono)' }}>
              {user?.sessionCount ?? 0} session{(user?.sessionCount ?? 0) !== 1 ? 's' : ''} recorded
            </p>
          </div>
          <Link to="/editor" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '11px 24px', borderRadius: 'var(--r-md)',
            background: 'var(--teal)', color: '#000',
            fontWeight: 700, fontSize: '0.875rem',
            boxShadow: '0 0 24px rgba(0,229,195,0.25)',
            transition: 'transform 0.15s, box-shadow 0.15s',
          }}
            onMouseEnter={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.transform = 'translateY(-1px)'; el.style.boxShadow = '0 0 36px rgba(0,229,195,0.4)'; }}
            onMouseLeave={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.transform = 'translateY(0)'; el.style.boxShadow = '0 0 24px rgba(0,229,195,0.25)'; }}
          >
            + New session
          </Link>
        </div>
      </div>

      <div style={{ maxWidth: 1140, margin: '0 auto', padding: '36px 2rem' }}>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, marginBottom: 44 }}>
          <StatCard label="Total sessions" value={sessions.length} accent="var(--teal)" />
          <StatCard label="Analysed" value={analysed.length} sub={`${sessions.length > 0 ? Math.round((analysed.length / sessions.length) * 100) : 0}% of total`} accent="var(--violet)" />
          <StatCard label="Avg auth score" value={avgScore !== null ? avgScore : '—'} sub="out of 100" accent="var(--gold)" />
          <StatCard label="Human verdicts" value={humanCount} sub={analysed.length > 0 ? `${Math.round((humanCount / analysed.length) * 100)}% of analysed` : '—'} accent="var(--emerald)" />
        </div>

        {/* Sessions */}
        <div>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16,
          }}>
            <div style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: 'var(--ink-3)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Recent sessions
            </div>
            {sessions.length > 0 && (
              <Link to="/analytics" style={{ fontSize: '0.75rem', color: 'var(--teal)', fontFamily: 'var(--font-mono)' }}>
                View analytics →
              </Link>
            )}
          </div>

          {loading ? (
            <div style={{ padding: '80px', textAlign: 'center' }}>
              <div style={{ width: 28, height: 28, border: '2px solid var(--border-soft)', borderTopColor: 'var(--teal)', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto 16px' }} />
              <div style={{ color: 'var(--ink-3)', fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}>Loading sessions…</div>
            </div>
          ) : sessions.length === 0 ? (
            <div style={{
              padding: '72px 40px', textAlign: 'center',
              background: 'var(--surface)', borderRadius: 'var(--r-xl)',
              border: '1px dashed var(--border-soft)',
              animation: 'fadeUp 0.5s ease',
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: 16,
                background: 'var(--teal-dim)', border: '1px solid rgba(0,229,195,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.5rem', margin: '0 auto 20px',
              }}>✍️</div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: 8 }}>No sessions yet</div>
              <div style={{ color: 'var(--ink-3)', fontSize: '0.85rem', marginBottom: 28, lineHeight: 1.6 }}>
                Start writing to build your unique authorship profile.<br />
                The more you write, the more accurate your analysis becomes.
              </div>
              <Link to="/editor" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '11px 28px', background: 'var(--teal)', color: '#000',
                borderRadius: 'var(--r-md)', fontWeight: 700, fontSize: '0.875rem',
                boxShadow: '0 0 24px rgba(0,229,195,0.25)',
              }}>
                Start writing →
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {sessions.map((s, i) => (
                <Link key={s._id} to={`/report/${s._id}`} style={{
                  display: 'flex', alignItems: 'center',
                  padding: '16px 20px', borderRadius: 'var(--r-md)',
                  background: 'var(--surface)', border: '1px solid var(--border-faint)',
                  transition: 'all 0.18s',
                  animation: `fadeUp 0.4s ease ${i * 0.04}s both`,
                  gap: 16, flexWrap: 'wrap',
                  textDecoration: 'none',
                }}
                  onMouseEnter={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.borderColor = 'var(--border-soft)'; el.style.background = 'var(--raised)'; el.style.transform = 'translateX(3px)'; }}
                  onMouseLeave={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.borderColor = 'var(--border-faint)'; el.style.background = 'var(--surface)'; el.style.transform = 'translateX(0)'; }}
                >
                  {/* Score circle */}
                  {s.analysis ? (
                    <ScorePill score={s.analysis.authenticityScore} />
                  ) : (
                    <div style={{
                      width: 40, height: 40, borderRadius: '50%',
                      border: '2px solid var(--border-soft)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--ink-3)' }}>—</span>
                    </div>
                  )}

                  {/* Main info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 4 }}>
                      {s.title || 'Untitled Session'}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--ink-3)', fontFamily: 'var(--font-mono)', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                      <span>{new Date(s.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      <span>{s.metadata?.totalWords ?? 0} words</span>
                      {s.metadata?.avgTypingSpeed ? <span>{s.metadata.avgTypingSpeed} WPM</span> : null}
                    </div>
                  </div>

                  {/* Right side */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                    <VerdictBadge verdict={s.analysis?.verdict} />
                    <span style={{
                      fontSize: '0.62rem', fontFamily: 'var(--font-mono)',
                      color: s.status === 'ANALYSED' ? 'var(--teal)' : s.status === 'COMPLETED' ? 'var(--ink-3)' : 'var(--gold)',
                      background: s.status === 'ANALYSED' ? 'var(--teal-dim)' : 'var(--raised)',
                      border: `1px solid ${s.status === 'ANALYSED' ? 'rgba(0,229,195,0.2)' : 'var(--border-faint)'}`,
                      padding: '2px 8px', borderRadius: 'var(--r-full)', letterSpacing: '0.06em',
                    }}>
                      {s.status}
                    </span>
                    <span style={{ color: 'var(--ink-3)', fontSize: '0.85rem' }}>→</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
