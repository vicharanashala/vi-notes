import { useRef, useState } from 'react';

type Metrics = {
  wordCount: number;
  sentenceCount: number;
  avgSentenceLength: number;
  vocabDiversity: number;
  typingSpeed: number;
  pauseCount: number;
  backspaceCount: number;
  pasteCount?: number;
  dnaScore: number;
  status: string;
  flags: string[];
};

type Profile = {
  avgTypingSpeed: number;
  avgPauseCount: number;
  avgBackspaceCount: number;
  avgSentenceLength: number;
  avgVocabDiversity: number;
  sessionCountUsed: number;
};

type User = {
  id: string;
  name: string;
  email: string;
};

type ApiResponse = {
  message: string;
  metrics?: Metrics;
  authenticityScore?: number;
  similarityScore?: number | null;
  riskLevel?: string;
  finalDecision?: string;
  profile?: Profile | null;
};

function App() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState<User | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [text, setText] = useState('');
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [pauseCount, setPauseCount] = useState(0);
  const [backspaceCount, setBackspaceCount] = useState(0);
  const [pasteCount, setPasteCount] = useState(0);
  const [message, setMessage] = useState('');

  const lastKeyTime = useRef<number | null>(null);

  const colors = {
    bg: '#f6f8fb',
    card: '#ffffff',
    text: '#0f172a',
    muted: '#64748b',
    line: '#e2e8f0',
    dark: '#111827',
    primary: '#2563eb',
    primarySoft: '#dbeafe',
    success: '#15803d',
    successSoft: '#dcfce7',
    warning: '#b45309',
    warningSoft: '#fef3c7',
    danger: '#b91c1c',
    dangerSoft: '#fee2e2',
  };

  const cardStyle: React.CSSProperties = {
    background: colors.card,
    border: `1px solid ${colors.line}`,
    borderRadius: '18px',
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '14px 16px',
    borderRadius: '12px',
    border: `1px solid ${colors.line}`,
    outline: 'none',
    fontSize: '14px',
    boxSizing: 'border-box',
    background: '#fff',
    marginBottom: '14px',
  };

  const primaryButton: React.CSSProperties = {
    background: colors.dark,
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    padding: '12px 18px',
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer',
  };

  const secondaryButton: React.CSSProperties = {
    background: '#fff',
    color: colors.text,
    border: `1px solid ${colors.line}`,
    borderRadius: '12px',
    padding: '12px 18px',
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer',
  };

  const getBadgeStyle = (status: string): React.CSSProperties => {
    const s = status.toLowerCase();
    if (s.includes('strong')) {
      return {
        background: colors.successSoft,
        color: colors.success,
        padding: '7px 12px',
        borderRadius: '999px',
        fontSize: '12px',
        fontWeight: 700,
      };
    }
    if (s.includes('moderate')) {
      return {
        background: colors.warningSoft,
        color: colors.warning,
        padding: '7px 12px',
        borderRadius: '999px',
        fontSize: '12px',
        fontWeight: 700,
      };
    }
    return {
      background: colors.dangerSoft,
      color: colors.danger,
      padding: '7px 12px',
      borderRadius: '999px',
      fontSize: '12px',
      fontWeight: 700,
    };
  };

  const handleSignup = async () => {
    try {
      const res = await fetch('http://localhost:5000/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      setMessage(data.message);
      if (res.ok) {
        setMode('login');
      }
    } catch {
      setMessage('Signup failed');
    }
  };

  const handleLogin = async () => {
    try {
      const res = await fetch('http://localhost:5000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        setToken(data.token);
        localStorage.setItem('token', data.token);
        setUser(data.user);
        setMessage(data.message);
      } else {
        setMessage(data.message);
      }
    } catch {
      setMessage('Login failed');
    }
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('token');
    setResult(null);
    setText('');
    setStartTime(null);
    setPauseCount(0);
    setBackspaceCount(0);
    setPasteCount(0);
    lastKeyTime.current = null;
    setMessage('');
    setMode('login');
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const currentTime = Date.now();
    const newValue = e.target.value;

    if (startTime === null) {
      setStartTime(currentTime);
    }

    if (lastKeyTime.current && currentTime - lastKeyTime.current > 2000) {
      setPauseCount((prev) => prev + 1);
    }

    if (newValue.length < text.length) {
      setBackspaceCount((prev) => prev + 1);
    }

    lastKeyTime.current = currentTime;
    setText(newValue);
  };

  const handlePaste = () => {
    setPasteCount((prev) => prev + 1);
  };

  const analyzeText = async () => {
    const endTime = Date.now();
    const totalTimeSeconds = startTime ? (endTime - startTime) / 1000 : 0;

    try {
      const res = await fetch('http://localhost:5000/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          text,
          totalTimeSeconds,
          pauseCount,
          backspaceCount,
          pasteCount,
        }),
      });

      const data: ApiResponse = await res.json();
      setResult(data);
    } catch {
      setResult({ message: 'Request failed' });
    }
  };

  const resetSession = () => {
    setText('');
    setResult(null);
    setStartTime(null);
    setPauseCount(0);
    setBackspaceCount(0);
    setPasteCount(0);
    lastKeyTime.current = null;
  };

  if (!token) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: colors.bg,
          fontFamily: 'Arial, sans-serif',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            ...cardStyle,
            width: '100%',
            maxWidth: '480px',
            padding: '34px',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '26px' }}>
            <div
              style={{
                width: '58px',
                height: '58px',
                margin: '0 auto 14px auto',
                borderRadius: '16px',
                background: colors.dark,
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '22px',
                fontWeight: 700,
              }}
            >
              V
            </div>
            <h1 style={{ margin: '0 0 8px 0', fontSize: '32px', color: colors.text }}>
              Vi-Notes
            </h1>
            <p style={{ margin: 0, color: colors.muted, fontSize: '14px' }}>
              Secure Writing DNA Verification
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button
              onClick={() => setMode('login')}
              style={{
                ...primaryButton,
                flex: 1,
                background: mode === 'login' ? colors.dark : '#fff',
                color: mode === 'login' ? '#fff' : colors.text,
                border: mode === 'login' ? 'none' : `1px solid ${colors.line}`,
              }}
            >
              Login
            </button>
            <button
              onClick={() => setMode('signup')}
              style={{
                ...primaryButton,
                flex: 1,
                background: mode === 'signup' ? colors.dark : '#fff',
                color: mode === 'signup' ? '#fff' : colors.text,
                border: mode === 'signup' ? 'none' : `1px solid ${colors.line}`,
              }}
            >
              Sign Up
            </button>
          </div>

          {mode === 'signup' && (
            <div>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={inputStyle}
              />
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={inputStyle}
              />
              <button style={{ ...primaryButton, width: '100%' }} onClick={handleSignup}>
                Create Account
              </button>
            </div>
          )}

          {mode === 'login' && (
            <div>
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={inputStyle}
              />
              <button style={{ ...primaryButton, width: '100%' }} onClick={handleLogin}>
                Login to Workspace
              </button>
            </div>
          )}

          {message && (
            <div
              style={{
                marginTop: '16px',
                padding: '12px 14px',
                background: '#f1f5f9',
                borderRadius: '12px',
                fontSize: '14px',
                color: colors.text,
              }}
            >
              {message}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: colors.bg,
        fontFamily: 'Arial, sans-serif',
        color: colors.text,
      }}
    >
      <div style={{ maxWidth: '1180px', margin: '0 auto', padding: '24px' }}>
        <div
          style={{
            ...cardStyle,
            padding: '18px 24px',
            marginBottom: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: '26px', lineHeight: 1.2 }}>
              Vi-Notes Writing DNA
            </h1>
            <p style={{ margin: '6px 0 0 0', color: colors.muted, fontSize: '14px' }}>
              Analyze writing behavior, detect suspicious input, and compare authorship consistency.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                padding: '8px 12px',
                borderRadius: '999px',
                background: colors.primarySoft,
                color: colors.primary,
                fontSize: '13px',
                fontWeight: 700,
              }}
            >
              {user?.name || 'User'}
            </div>
            <button style={secondaryButton} onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '14px',
            marginBottom: '20px',
          }}
        >
          <div style={{ ...cardStyle, padding: '18px' }}>
            <div style={{ color: colors.muted, fontSize: '13px', marginBottom: '8px' }}>DNA Score</div>
            <div style={{ fontSize: '28px', fontWeight: 700 }}>
              {result?.metrics ? result.metrics.dnaScore : '--'}
            </div>
          </div>

          <div style={{ ...cardStyle, padding: '18px' }}>
            <div style={{ color: colors.muted, fontSize: '13px', marginBottom: '8px' }}>Similarity</div>
            <div style={{ fontSize: '28px', fontWeight: 700 }}>
              {typeof result?.similarityScore === 'number' ? result.similarityScore : '--'}
            </div>
          </div>

          <div style={{ ...cardStyle, padding: '18px' }}>
            <div style={{ color: colors.muted, fontSize: '13px', marginBottom: '8px' }}>Paste Count</div>
            <div style={{ fontSize: '28px', fontWeight: 700 }}>
              {result?.metrics?.pasteCount ?? pasteCount}
            </div>
          </div>

          <div style={{ ...cardStyle, padding: '18px' }}>
            <div style={{ color: colors.muted, fontSize: '13px', marginBottom: '8px' }}>Profile</div>
            <div style={{ marginTop: '6px' }}>
              <span style={result?.profile ? getBadgeStyle('strong') : getBadgeStyle('moderate')}>
                {result?.profile ? 'Ready' : 'Collecting Samples'}
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.35fr 1fr',
            gap: '20px',
          }}
        >
          <div style={{ ...cardStyle, padding: '22px' }}>
            <h2 style={{ marginTop: 0, marginBottom: '8px', fontSize: '24px' }}>Writing Workspace</h2>
            <p style={{ marginTop: 0, color: colors.muted, lineHeight: 1.6 }}>
              Write naturally in the editor below. The system tracks timing, pauses, corrections, paste actions, and writing structure.
            </p>

            <textarea
              rows={16}
              value={text}
              onChange={handleChange}
              onPaste={handlePaste}
              placeholder="Write here to analyze writing DNA..."
              style={{
                width: '100%',
                borderRadius: '16px',
                border: `1px solid ${colors.line}`,
                padding: '16px',
                fontSize: '15px',
                resize: 'vertical',
                outline: 'none',
                boxSizing: 'border-box',
                minHeight: '320px',
                background: '#fff',
              }}
            />

            <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
              <button style={primaryButton} onClick={analyzeText}>
                Analyze Writing
              </button>
              <button style={secondaryButton} onClick={resetSession}>
                Reset Session
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gap: '20px' }}>
            <div style={{ ...cardStyle, padding: '22px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '14px',
                }}
              >
                <h2 style={{ margin: 0, fontSize: '24px' }}>Session Result</h2>
                {result?.metrics?.status && (
                  <span style={getBadgeStyle(result.metrics.status)}>
                    {result.metrics.status}
                  </span>
                )}
              </div>

              {!result && (
                <p style={{ margin: 0, color: colors.muted }}>
                  Run an analysis to view metrics, flags, and profile details.
                </p>
              )}

              {result?.metrics && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '12px',
                  }}
                >
                  <div><strong>Words</strong><br />{result.metrics.wordCount}</div>
                  <div><strong>Sentences</strong><br />{result.metrics.sentenceCount}</div>
                  <div><strong>Avg Sentence Length</strong><br />{result.metrics.avgSentenceLength}</div>
                  <div><strong>Vocabulary Diversity</strong><br />{result.metrics.vocabDiversity}</div>
                  <div><strong>Typing Speed</strong><br />{result.metrics.typingSpeed} wps</div>
                  <div><strong>Pause Count</strong><br />{result.metrics.pauseCount}</div>
                  <div><strong>Backspace Count</strong><br />{result.metrics.backspaceCount}</div>
                  <div><strong>Paste Count</strong><br />{result.metrics.pasteCount ?? 0}</div>
                </div>
              )}
            </div>

            <div style={{ ...cardStyle, padding: '22px' }}>
              <h2 style={{ marginTop: 0, fontSize: '24px' }}>Writing Profile</h2>

              {result?.profile ? (
                <div style={{ display: 'grid', gap: '10px' }}>
                  <div><strong>Sessions Used:</strong> {result.profile.sessionCountUsed}</div>
                  <div><strong>Average Typing Speed:</strong> {result.profile.avgTypingSpeed}</div>
                  <div><strong>Average Pause Count:</strong> {result.profile.avgPauseCount}</div>
                  <div><strong>Average Backspace Count:</strong> {result.profile.avgBackspaceCount}</div>
                  <div><strong>Average Sentence Length:</strong> {result.profile.avgSentenceLength}</div>
                  <div><strong>Average Vocabulary Diversity:</strong> {result.profile.avgVocabDiversity}</div>
                </div>
              ) : (
                <p style={{ margin: 0, color: colors.muted, lineHeight: 1.6 }}>
                  A profile is created after at least 3 sessions. Keep using the same account to build a reliable writing baseline.
                </p>
              )}
            </div>

            <div style={{ ...cardStyle, padding: '22px' }}>
              <h2 style={{ marginTop: 0, fontSize: '24px' }}>Suspicious Signals</h2>

              {result?.metrics?.flags && result.metrics.flags.length > 0 ? (
                <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: 1.7 }}>
                  {result.metrics.flags.map((flag, index) => (
                    <li key={index}>{flag}</li>
                  ))}
                </ul>
              ) : (
                <p style={{ margin: 0, color: colors.muted }}>
                  No suspicious signals detected for this session.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;