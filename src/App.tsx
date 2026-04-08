import { useEffect, useMemo, useState } from "react";

type EventType = "keydown" | "delete" | "paste" | "composition";

type SessionEvent = {
  t: number;
  type: EventType;
  key?: string;
  length?: number;
};

type AnalysisResponse = {
  authenticityScore: number;
  confidenceBand: string;
  suspiciousPatterns: string[];
  evidence: {
    wordCount: number;
    sentenceCount: number;
    wordsPerMinute: number;
    pauseCount: number;
    correctionCount: number;
    pasteCount: number;
    rhythmVariance: number;
    lexicalDiversity: number;
    sentenceLengthVariance: number;
  };
};

type AuthUser = {
  id: string;
  email: string;
};

const TOKEN_STORAGE_KEY = "vi-notes-token";
const now = () => performance.now();

export default function App() {
  const [text, setText] = useState("");
  const [events, setEvents] = useState<SessionEvent[]>([]);
  const [sessionStart, setSessionStart] = useState<number | null>(null);
  const [report, setReport] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null); 
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  const quickStats = useMemo(() => {
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    const keyEvents = events.filter((event) => event.type === "keydown").length;
    const deleteEvents = events.filter((event) => event.type === "delete").length;
    const pasteEvents = events.filter((event) => event.type === "paste").length;

    return { wordCount, keyEvents, deleteEvents, pasteEvents };
  }, [text, events]);

  const anomalyHints = useMemo(() => {
    const hints: string[] = [];

    if (quickStats.pasteEvents > 0) {
      hints.push("Large paste operations reduce authenticity confidence.");
    }

    if (quickStats.wordCount > 120 && quickStats.deleteEvents < 2) {
      hints.push("Very low correction rate for long writing can be suspicious.");
    }

    if (quickStats.wordCount > 0 && quickStats.keyEvents < quickStats.wordCount * 2) {
      hints.push("Text volume and keyboard activity look weakly correlated.");
    }

    return hints;
  }, [quickStats.deleteEvents, quickStats.keyEvents, quickStats.pasteEvents, quickStats.wordCount]);

  useEffect(() => {
    const storedToken = window.localStorage.getItem(TOKEN_STORAGE_KEY);

    if (!storedToken) {
      return;
    }

    window.viNotes
      .getCurrentUser(storedToken)
      .then((result) => {
        setToken(storedToken);
        setUser(result.user);
        setAuthError(null);
      })
      .catch(() => {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      });
  }, []);

  const recordEvent = (event: Omit<SessionEvent, "t">) => {
    const timestamp = now();
    setSessionStart((current) => current ?? timestamp);
    setEvents((current) => [...current, { ...event, t: timestamp }]);
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (event) => {
    const isDelete = event.key === "Backspace" || event.key === "Delete";
    if (isDelete) {
      recordEvent({ type: "delete", key: event.key, length: text.length });
      return;
    }

    recordEvent({ type: "keydown", key: event.key, length: text.length });
  };

  const handlePaste: React.ClipboardEventHandler<HTMLTextAreaElement> = (event) => {
    const pasted = event.clipboardData.getData("text");
    recordEvent({ type: "paste", length: pasted.length });
  };

  const handleChange: React.ChangeEventHandler<HTMLTextAreaElement> = (event) => {
    setText(event.target.value);
    setReport(null);
    setError(null);
  };

  const resetSession = () => {
    setText("");
    setEvents([]);
    setSessionStart(null);
    setReport(null);
    setError(null);
  };

  const handleAuthSubmit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError(null);

    try {
      const action = authMode === "register" ? window.viNotes.register : window.viNotes.login;
      const result = await action({
        email,
        password
      });

      window.localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
      setToken(result.token);
      setUser(result.user);
      setPassword("");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Authentication failed";
      setAuthError(message);
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setReport(null);
    setError(null);
    setPassword("");
  };

  const analyzeAndSave = async () => {
    if (!token) {
      setError("Log in to save this session.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const startedAt = sessionStart ?? now();
      const endedAt = now();
      const result = await window.viNotes.saveSession(token, {
        text,
        events,
        startedAt,
        endedAt
      });

      setReport(result.session.report);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown analysis error";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="page-shell auth-shell">
        <section className="panel auth-screen">
          <p className="eyebrow">Vi-Notes Authenticity Studio</p>
          <h1>{authMode === "register" ? "Create your account." : "Welcome back."}</h1>
          <p className="subtitle">
            Sign in first, then enter the writing studio. Each saved writing session will still be
            linked to your account behind the scenes.
          </p>

          <form className="auth-card-form" onSubmit={handleAuthSubmit}>
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </label>

            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 6 characters"
                autoComplete={authMode === "register" ? "new-password" : "current-password"}
              />
            </label>

            <button className="solid wide-button" type="submit" disabled={authLoading}>
              {authLoading
                ? "Please wait..."
                : authMode === "register"
                  ? "Create Account"
                  : "Log In"}
            </button>

            <button
              className="ghost wide-button"
              type="button"
              onClick={() => {
                setAuthMode((current) => (current === "register" ? "login" : "register"));
                setAuthError(null);
              }}
            >
              {authMode === "register" ? "Already have an account? Log in" : "Need an account? Register"}
            </button>
          </form>

          {authError && <p className="error">{authError}</p>}
        </section>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <header className="hero hero-bar">
        <div>
          <p className="eyebrow">Vi-Notes Authenticity Studio</p>
          <h1>Prove that writing is truly human.</h1>
          <p className="subtitle">
            Compose naturally while Vi-Notes captures typing rhythm, correction behavior, and
            linguistic signatures.
          </p>
        </div>

        <div className="auth-summary">
          <strong>{user.email}</strong>
          <button className="ghost" onClick={logout}>
            Log Out
          </button>
        </div>
      </header>

      <main className="layout-grid">
        <section className="panel writer-panel">
          <div className="panel-header">
            <h2>Writing Session</h2>
            <div className="actions">
              <button className="ghost" onClick={resetSession}>
                Reset
              </button>
              <button className="solid" onClick={analyzeAndSave} disabled={loading || text.trim().length < 20}>
                {loading ? "Saving..." : "Generate & Save Report"}
              </button>
            </div>
          </div>

          <textarea
            className="writer"
            value={text}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onChange={handleChange}
            placeholder="Start writing freely. Vi-Notes silently captures your typing signature..."
          />

          <div className="stats-row">
            <div>
              <span>Words</span>
              <strong>{quickStats.wordCount}</strong>
            </div>
            <div>
              <span>Key Events</span>
              <strong>{quickStats.keyEvents}</strong>
            </div>
            <div>
              <span>Corrections</span>
              <strong>{quickStats.deleteEvents}</strong>
            </div>
            <div>
              <span>Pastes</span>
              <strong>{quickStats.pasteEvents}</strong>
            </div>
          </div>
        </section>

        <section className="panel report-panel">
          <h2>Live Integrity Signals</h2>
          {anomalyHints.length === 0 ? (
            <p className="safe">No suspicious activity detected in this session so far.</p>
          ) : (
            <ul className="hints">
              {anomalyHints.map((hint) => (
                <li key={hint}>{hint}</li>
              ))}
            </ul>
          )}

          <h2>Authenticity Report</h2>
          {error && <p className="error">{error}</p>}
          {!report && !error && <p className="muted">Generate a report after writing at least 20 characters.</p>}

          {report && (
            <article className="report-card">
              <div className="score-wrap">
                <div className="score-ring">
                  <span>{report.authenticityScore}</span>
                </div>
                <div>
                  <p className="label">Confidence Band</p>
                  <h3>{report.confidenceBand}</h3>
                </div>
              </div>

              <div className="evidence-grid">
                <p>WPM: {report.evidence.wordsPerMinute}</p>
                <p>Pauses: {report.evidence.pauseCount}</p>
                <p>Corrections: {report.evidence.correctionCount}</p>
                <p>Lexical Diversity: {report.evidence.lexicalDiversity}</p>
                <p>Sentence Variance: {report.evidence.sentenceLengthVariance}</p>
                <p>Rhythm Variance: {report.evidence.rhythmVariance}</p>
              </div>

              {report.suspiciousPatterns.length > 0 && (
                <ul className="flags">
                  {report.suspiciousPatterns.map((pattern) => (
                    <li key={pattern}>{pattern}</li>
                  ))}
                </ul>
              )}
            </article>
          )}
        </section>
      </main>
    </div>
  );
}
