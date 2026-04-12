import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import client from '../api/client';
import type { Session } from '../types/session.types';

const VERDICT_COLORS: Record<string, string> = {
  HUMAN: 'var(--emerald)',
  AI_SUSPECTED: 'var(--rose)',
  MIXED: 'var(--gold)',
  INSUFFICIENT_DATA: 'var(--ink-3)',
};

const MiniBar = ({ label, value, max, color }: { label: string; value: number; max: number; color: string }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
    <div style={{ width: 90, fontSize: '0.72rem', color: 'var(--ink-3)', fontFamily: 'var(--font-mono)', flexShrink: 0, textAlign: 'right' }}>{label}</div>
    <div style={{ flex: 1, height: 8, background: 'var(--float)', borderRadius: 4, overflow: 'hidden' }}>
      <div style={{
        height: '100%', width: max > 0 ? `${(value / max) * 100}%` : '0%',
        background: color, borderRadius: 4,
        boxShadow: `0 0 8px ${color}50`,
        transition: 'width 0.8s ease',
      }} />
    </div>
    <div style={{ width: 32, fontSize: '0.72rem', color, fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{value}</div>
  </div>
);

export const Analytics = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/sessions?limit=50').then(r => setSessions(r.data.sessions)).finally(() => setLoading(false));
  }, []);

  const analysed = sessions.filter(s => s.status === 'ANALYSED' && s.analysis);
  const scores = analysed.map(s => s.analysis!.authenticityScore);
  const avgScore = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  const maxScore = scores.length ? Math.max(...scores) : 0;
  const minScore = scores.length ? Math.min(...scores) : 0;

  // Verdict distribution
  const verdictCounts = analysed.reduce<Record<string, number>>((acc, s) => {
    const v = s.analysis!.verdict;
    acc[v] = (acc[v] || 0) + 1;
    return acc;
  }, {});

  // Score histogram buckets: 0-20, 20-40, 40-60, 60-80, 80-100
  const buckets = [0, 0, 0, 0, 0];
  scores.forEach(s => {
    const i = Math.min(Math.floor(s / 20), 4);
    buckets[i]++;
  });
  const maxBucket = Math.max(...buckets, 1);

  // Top sessions by score
  const topSessions = [...analysed].sort((a, b) => b.analysis!.authenticityScore - a.analysis!.authenticityScore).slice(0, 5);

  // Words written over time
  const totalWords = sessions.reduce((sum, s) => sum + (s.metadata?.totalWords ?? 0), 0);
  const avgWords = sessions.length > 0 ? Math.round(totalWords / sessions.length) : 0;

  return (
    <div className="page" style={{ paddingTop: 56, background: 'var(--void)' }}>
      <Navbar />

      <div style={{
        borderBottom: '1px solid var(--border-faint)',
        background: 'var(--deep)',
        padding: '28px 2rem 24px',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: 'var(--teal)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>Analytics</div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 700, letterSpacing: '-0.03em' }}>Your authorship profile</h1>
          </div>
          <Link to="/editor" style={{
            padding: '10px 22px', borderRadius: 'var(--r-md)',
            background: 'var(--teal)', color: '#000',
            fontSize: '0.85rem', fontWeight: 700,
            boxShadow: '0 0 20px rgba(0,229,195,0.25)',
          }}>+ New session</Link>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '36px 2rem' }}>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px' }}>
            <div style={{ width: 28, height: 28, border: '2px solid var(--border-soft)', borderTopColor: 'var(--teal)', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto 16px' }} />
            <div style={{ color: 'var(--ink-3)', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>Loading analytics…</div>
          </div>
        ) : analysed.length === 0 ? (
          <div style={{
            padding: '72px 40px', textAlign: 'center',
            background: 'var(--surface)', borderRadius: 'var(--r-xl)',
            border: '1px dashed var(--border-soft)',
          }}>
            <div style={{ fontSize: '2rem', marginBottom: 16 }}>📊</div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: 8 }}>No data yet</div>
            <div style={{ color: 'var(--ink-3)', fontSize: '0.85rem', marginBottom: 24 }}>
              Complete and analyse at least one session to see your analytics.
            </div>
            <Link to="/editor" style={{
              display: 'inline-flex', padding: '10px 24px', background: 'var(--teal)', color: '#000',
              borderRadius: 'var(--r-md)', fontWeight: 700, fontSize: '0.875rem',
            }}>Start writing →</Link>
          </div>
        ) : (
          <>
            {/* Overview stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 32 }}>
              {[
                { label: 'Sessions', val: sessions.length, color: 'var(--teal)' },
                { label: 'Analysed', val: analysed.length, color: 'var(--violet)' },
                { label: 'Avg score', val: Math.round(avgScore), color: avgScore >= 72 ? 'var(--emerald)' : avgScore >= 42 ? 'var(--gold)' : 'var(--rose)' },
                { label: 'Best score', val: Math.round(maxScore), color: 'var(--emerald)' },
                { label: 'Lowest', val: Math.round(minScore), color: 'var(--rose)' },
                { label: 'Total words', val: totalWords.toLocaleString(), color: 'var(--teal)' },
              ].map(({ label, val, color }) => (
                <div key={label} style={{
                  padding: '20px 16px', borderRadius: 'var(--r-lg)',
                  background: 'var(--surface)', border: '1px solid var(--border-faint)',
                }}>
                  <div style={{ fontSize: '0.62rem', fontFamily: 'var(--font-mono)', color: 'var(--ink-3)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>{label}</div>
                  <div style={{ fontSize: '1.7rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color, letterSpacing: '-0.04em', lineHeight: 1 }}>{val}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20, marginBottom: 24 }}>
              {/* Score histogram */}
              <div style={{
                padding: '24px', borderRadius: 'var(--r-lg)',
                background: 'var(--surface)', border: '1px solid var(--border-faint)',
              }}>
                <div style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: 'var(--ink-3)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 20 }}>Score distribution</div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 100 }}>
                  {buckets.map((count, i) => {
                    const rangeLabel = `${i * 20}–${(i + 1) * 20}`;
                    const h = maxBucket > 0 ? (count / maxBucket) * 80 : 0;
                    const color = i >= 4 ? 'var(--emerald)' : i >= 3 ? 'var(--teal)' : i >= 2 ? 'var(--gold)' : 'var(--rose)';
                    return (
                      <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                        <div style={{ fontSize: '0.6rem', fontFamily: 'var(--font-mono)', color: count > 0 ? color : 'transparent' }}>{count}</div>
                        <div style={{
                          width: '100%', height: `${h}px`, background: color,
                          borderRadius: '3px 3px 0 0', transition: 'height 0.8s ease',
                          boxShadow: count > 0 ? `0 0 8px ${color}40` : 'none',
                          minHeight: count > 0 ? 4 : 0,
                        }} />
                        <div style={{ fontSize: '0.58rem', fontFamily: 'var(--font-mono)', color: 'var(--ink-3)' }}>{rangeLabel}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Verdict distribution */}
              <div style={{
                padding: '24px', borderRadius: 'var(--r-lg)',
                background: 'var(--surface)', border: '1px solid var(--border-faint)',
              }}>
                <div style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: 'var(--ink-3)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 20 }}>Verdict breakdown</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {['HUMAN', 'MIXED', 'AI_SUSPECTED', 'INSUFFICIENT_DATA'].map(v => {
                    const count = verdictCounts[v] || 0;
                    const color = VERDICT_COLORS[v];
                    const label = v === 'INSUFFICIENT_DATA' ? 'Pending' : v === 'AI_SUSPECTED' ? 'AI Suspected' : v.charAt(0) + v.slice(1).toLowerCase().replace('_', ' ');
                    return (
                      <MiniBar key={v} label={label} value={count} max={analysed.length} color={color} />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Top sessions */}
            <div style={{
              padding: '24px', borderRadius: 'var(--r-lg)',
              background: 'var(--surface)', border: '1px solid var(--border-faint)',
            }}>
              <div style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: 'var(--ink-3)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16 }}>
                Top scored sessions
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {topSessions.map((s, i) => {
                  const score = s.analysis!.authenticityScore;
                  const color = score >= 72 ? 'var(--emerald)' : score >= 42 ? 'var(--gold)' : 'var(--rose)';
                  return (
                    <Link key={s._id} to={`/report/${s._id}`} style={{
                      display: 'flex', alignItems: 'center', gap: 14,
                      padding: '12px 16px', borderRadius: 'var(--r-md)',
                      background: 'var(--raised)', border: '1px solid var(--border-faint)',
                      transition: 'all 0.15s', textDecoration: 'none',
                    }}
                      onMouseEnter={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.borderColor = 'var(--border-soft)'; }}
                      onMouseLeave={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.borderColor = 'var(--border-faint)'; }}
                    >
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%',
                        background: `${color}15`, border: `1.5px solid ${color}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color, fontWeight: 700,
                        flexShrink: 0,
                      }}>#{i + 1}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 500, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {s.title || 'Untitled'}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--ink-3)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
                          {s.metadata?.totalWords ?? 0} words · {new Date(s.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', fontWeight: 700, color, letterSpacing: '-0.03em' }}>
                        {Math.round(score)}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
