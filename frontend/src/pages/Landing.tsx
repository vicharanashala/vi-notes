import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';

const Stat = ({ value, label }: { value: string; label: string }) => (
  <div style={{ textAlign: 'center' }}>
    <div style={{
      fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
      fontWeight: 700, fontFamily: 'var(--font-mono)',
      color: 'var(--teal)', lineHeight: 1,
      letterSpacing: '-0.04em',
    }}>{value}</div>
    <div style={{ fontSize: '0.78rem', color: 'var(--ink-3)', marginTop: 6, fontWeight: 500 }}>{label}</div>
  </div>
);

const Feature = ({ icon, title, desc, accent }: { icon: string; title: string; desc: string; accent: string }) => (
  <div style={{
    padding: '28px 26px',
    borderRadius: 'var(--r-lg)',
    background: 'var(--surface)',
    border: '1px solid var(--border-faint)',
    position: 'relative', overflow: 'hidden',
    transition: 'border-color 0.2s, transform 0.2s, box-shadow 0.2s',
  }}
    onMouseEnter={e => {
      const el = e.currentTarget as HTMLDivElement;
      el.style.borderColor = `${accent}40`;
      el.style.transform = 'translateY(-3px)';
      el.style.boxShadow = `0 12px 40px rgba(0,0,0,0.5), 0 0 0 1px ${accent}20`;
    }}
    onMouseLeave={e => {
      const el = e.currentTarget as HTMLDivElement;
      el.style.borderColor = 'var(--border-faint)';
      el.style.transform = 'translateY(0)';
      el.style.boxShadow = 'none';
    }}
  >
    {/* Gradient corner accent */}
    <div style={{
      position: 'absolute', top: 0, right: 0,
      width: 80, height: 80,
      background: `radial-gradient(circle at 100% 0%, ${accent}18 0%, transparent 70%)`,
    }} />
    <div style={{ fontSize: '1.6rem', marginBottom: 16 }}>{icon}</div>
    <div style={{ fontWeight: 600, marginBottom: 8, fontSize: '1rem', letterSpacing: '-0.01em' }}>{title}</div>
    <div style={{ fontSize: '0.85rem', color: 'var(--ink-3)', lineHeight: 1.7 }}>{desc}</div>
  </div>
);

const HowStep = ({ n, title, desc }: { n: string; title: string; desc: string }) => (
  <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
    <div style={{
      width: 40, height: 40, borderRadius: '50%',
      background: 'var(--raised)', border: '1px solid var(--border-soft)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'var(--font-mono)', fontSize: '0.78rem',
      color: 'var(--teal)', fontWeight: 500, flexShrink: 0,
    }}>{n}</div>
    <div>
      <div style={{ fontWeight: 600, marginBottom: 4, fontSize: '0.95rem' }}>{title}</div>
      <div style={{ fontSize: '0.84rem', color: 'var(--ink-3)', lineHeight: 1.65 }}>{desc}</div>
    </div>
  </div>
);

export const Landing = () => (
  <div className="page" style={{ background: 'var(--void)' }}>
    <Navbar />

    {/* Hero */}
    <section style={{
      minHeight: '100vh',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '80px 2rem 60px',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Animated grid */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0,
        backgroundImage: `
          linear-gradient(rgba(0,229,195,0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,229,195,0.04) 1px, transparent 1px)
        `,
        backgroundSize: '48px 48px',
      }} />

      {/* Glow orbs */}
      <div style={{
        position: 'absolute', top: '15%', left: '15%',
        width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(0,229,195,0.07) 0%, transparent 65%)',
        zIndex: 0, animation: 'float 8s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', top: '30%', right: '10%',
        width: 300, height: 300,
        background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 65%)',
        zIndex: 0, animation: 'float 10s ease-in-out infinite reverse',
      }} />

      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: 820, animation: 'fadeUp 0.8s ease' }}>
        {/* Badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '6px 18px', borderRadius: 'var(--r-full)',
          background: 'rgba(0,229,195,0.08)',
          border: '1px solid rgba(0,229,195,0.25)',
          marginBottom: 36,
          fontSize: '0.72rem', fontFamily: 'var(--font-mono)',
          color: 'var(--teal)', letterSpacing: '0.1em',
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--teal)', display: 'inline-block', animation: 'pulse-teal 2s infinite' }} />
          BEHAVIORAL AUTHORSHIP VERIFICATION
        </div>

        <h1 style={{
          fontFamily: 'var(--font-serif)',
          fontWeight: 700,
          fontSize: 'clamp(2.6rem, 6.5vw, 5.2rem)',
          lineHeight: 1.06,
          letterSpacing: '-0.02em',
          marginBottom: 28,
        }}>
          Prove you wrote it.{' '}
          <span style={{
            fontStyle: 'italic', fontWeight: 400,
            background: 'linear-gradient(135deg, var(--teal), var(--violet))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>The way you typed</span>{' '}
          never lies.
        </h1>

        <p style={{
          fontSize: '1.05rem', color: 'var(--ink-2)', lineHeight: 1.75,
          maxWidth: 580, margin: '0 auto 48px',
        }}>
          Vi-Notes monitors your writing in real-time — capturing keystroke rhythms,
          pause patterns, and correction behaviors — then runs an ML pipeline to generate
          a cryptographic authenticity report.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '13px 32px', borderRadius: 'var(--r-md)',
            background: 'var(--teal)', color: '#000',
            fontSize: '0.95rem', fontWeight: 700,
            boxShadow: '0 0 32px rgba(0,229,195,0.3)',
            transition: 'transform 0.15s, box-shadow 0.15s',
          }}
            onMouseEnter={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.transform = 'translateY(-2px)'; el.style.boxShadow = '0 0 48px rgba(0,229,195,0.45)'; }}
            onMouseLeave={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.transform = 'translateY(0)'; el.style.boxShadow = '0 0 32px rgba(0,229,195,0.3)'; }}
          >
            Start writing free →
          </Link>
          <Link to="/login" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '13px 32px', borderRadius: 'var(--r-md)',
            background: 'transparent',
            border: '1px solid var(--border-soft)',
            color: 'var(--ink-2)', fontSize: '0.95rem', fontWeight: 500,
          }}>
            Sign in
          </Link>
        </div>

        {/* Mini demo indicators */}
        <div style={{
          display: 'flex', justifyContent: 'center', gap: 24,
          marginTop: 56, flexWrap: 'wrap',
        }}>
          {[
            { label: 'Keystrokes tracked', color: 'var(--teal)' },
            { label: 'Pauses detected', color: 'var(--violet)' },
            { label: 'Paste events logged', color: 'var(--gold)' },
          ].map(({ label, color }) => (
            <div key={label} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              fontSize: '0.75rem', fontFamily: 'var(--font-mono)',
              color: 'var(--ink-3)',
            }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: color }} />
              {label}
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Stats */}
    <section style={{
      padding: '60px 2rem',
      borderTop: '1px solid var(--border-faint)',
      borderBottom: '1px solid var(--border-faint)',
      background: 'linear-gradient(180deg, var(--void) 0%, var(--deep) 100%)',
    }}>
      <div style={{
        maxWidth: 900, margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 40,
      }}>
        <Stat value="20+" label="Behavioral features" />
        <Stat value="8" label="Anomaly detectors" />
        <Stat value="<2s" label="Analysis time" />
        <Stat value="3-layer" label="Fusion pipeline" />
        <Stat value="4" label="Verdict levels" />
      </div>
    </section>

    {/* Features */}
    <section style={{ padding: '100px 2rem', maxWidth: 1160, margin: '0 auto', width: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 64 }}>
        <div style={{
          fontSize: '0.7rem', fontFamily: 'var(--font-mono)',
          color: 'var(--teal)', letterSpacing: '0.12em',
          textTransform: 'uppercase', marginBottom: 12,
        }}>What we capture</div>
        <h2 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)', fontWeight: 700, letterSpacing: '-0.02em' }}>
          Every keystroke tells a story.
        </h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        <Feature
          icon="⌨️"
          title="Keystroke dynamics"
          desc="Flight time, dwell time, and inter-key intervals form a unique biometric signature that's nearly impossible to replicate."
          accent="var(--teal)"
        />
        <Feature
          icon="⏸"
          title="Pause patterns"
          desc="When writers stop to think, plan, or reconsider — those gaps are captured and weighted as authenticity signals."
          accent="var(--violet)"
        />
        <Feature
          icon="⌫"
          title="Error & correction rate"
          desc="Humans make mistakes. The pattern of backspacing and rewriting is a powerful indicator of genuine cognitive effort."
          accent="var(--gold)"
        />
        <Feature
          icon="📋"
          title="Paste detection"
          desc="Every clipboard paste is logged with position, size, and timing — immediately flagged and weighted in the ML model."
          accent="var(--rose)"
        />
        <Feature
          icon="🧬"
          title="Writing DNA"
          desc="Burst rhythms, typing bursts, and speed variation build a personal authorship profile unique to each writer."
          accent="var(--teal)"
        />
        <Feature
          icon="🔬"
          title="Text linguistics"
          desc="Sentence length variation, vocabulary richness, and transition word density expose AI-generated text patterns."
          accent="var(--emerald)"
        />
      </div>
    </section>

    {/* How it works */}
    <section style={{
      padding: '80px 2rem',
      background: 'var(--surface)',
      borderTop: '1px solid var(--border-faint)',
      borderBottom: '1px solid var(--border-faint)',
    }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <div style={{
            fontSize: '0.7rem', fontFamily: 'var(--font-mono)',
            color: 'var(--violet)', letterSpacing: '0.12em',
            textTransform: 'uppercase', marginBottom: 12,
          }}>The pipeline</div>
          <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', fontWeight: 700, letterSpacing: '-0.02em' }}>
            How analysis works
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          <HowStep n="01" title="Write in the editor" desc="The distraction-free editor records every keystroke event, paste action, and pause — invisibly and in real-time." />
          <HowStep n="02" title="Submit for analysis" desc="Hit 'Analyse' and your session data is sent through our three-layer ML pipeline: feature extraction, anomaly detection, and fusion scoring." />
          <HowStep n="03" title="Receive your report" desc="Get a scored authenticity report with a 0–100 score, behavioral breakdown, and detailed flags for any suspicious patterns detected." />
          <HowStep n="04" title="Share your proof" desc="Download or share your report as cryptographic evidence of human authorship for submissions, exams, or professional work." />
        </div>
      </div>
    </section>

    {/* CTA */}
    <section style={{
      padding: '100px 2rem',
      textAlign: 'center',
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 600, height: 400,
        background: 'radial-gradient(ellipse, rgba(0,229,195,0.08) 0%, transparent 65%)',
      }} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <h2 style={{
          fontSize: 'clamp(1.8rem, 4vw, 3rem)', fontWeight: 700,
          letterSpacing: '-0.02em', marginBottom: 16,
          fontFamily: 'var(--font-serif)',
        }}>
          Ready to prove your{' '}
          <span style={{ fontStyle: 'italic', color: 'var(--teal)' }}>authorship?</span>
        </h2>
        <p style={{ color: 'var(--ink-3)', marginBottom: 36, fontSize: '0.95rem' }}>
          Free to start. No credit card required.
        </p>
        <Link to="/register" style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '14px 36px', borderRadius: 'var(--r-md)',
          background: 'var(--teal)', color: '#000',
          fontSize: '1rem', fontWeight: 700,
          boxShadow: '0 0 40px rgba(0,229,195,0.35)',
        }}>
          Create free account →
        </Link>
      </div>
    </section>

    {/* Footer */}
    <footer style={{
      borderTop: '1px solid var(--border-faint)',
      padding: '24px 2rem',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      color: 'var(--ink-4)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)',
      flexWrap: 'wrap', gap: 8,
    }}>
      <span>© 2025 vi-notes · MIT license</span>
      <span>behavioral authorship verification</span>
    </footer>
  </div>
);
