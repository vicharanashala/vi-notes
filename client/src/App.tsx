import React, { FormEvent, useEffect, useRef, useState } from 'react';

const API_BASE = 'http://localhost:5000';

type KeystrokeEventType = 'down' | 'up';

interface KeystrokeSample {
  t: number; 
  dt: number | null; 
  kind: KeystrokeEventType;
  isCharKey: boolean; 
}

interface PasteSample {
  t: number;
  length: number;
}

interface SessionRecord {
  id: string;
  createdAt: string;
  content: string;
  keystrokes: KeystrokeSample[];
  pastes: PasteSample[];
  userId: string | null;
}

interface UserInfo {
  id: string;
  email: string;
  name: string | null;
}

interface AuthResponse {
  token: string;
  user: UserInfo;
}

const SESSIONS_KEY = 'viNotesSessions';
const AUTH_TOKEN_KEY = 'viNotesAuthToken';
const AUTH_USER_KEY = 'viNotesAuthUser';

const loadSessions = (): SessionRecord[] => {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    return raw ? (JSON.parse(raw) as SessionRecord[]) : [];
  } catch {
    return [];
  }
};

const persistSessions = (sessions: SessionRecord[]) => {
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
};

export const App: React.FC = () => {
  const [content, setContent] = useState('');
  const [keystrokes, setKeystrokes] = useState<KeystrokeSample[]>([]);
  const [pastes, setPastes] = useState<PasteSample[]>([]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [view, setView] = useState<'editor' | 'account'>('editor');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserInfo | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [savingSession, setSavingSession] = useState(false);
  const lastEventTimeRef = useRef<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const local = loadSessions();
    if (local.length > 0) {
      setSessions(local);
    }
  }, []);

  useEffect(() => {
    const savedToken = localStorage.getItem(AUTH_TOKEN_KEY);
    const savedUserRaw = localStorage.getItem(AUTH_USER_KEY);

    if (savedToken && savedUserRaw) {
      try {
        const savedUser = JSON.parse(savedUserRaw) as UserInfo;
        setAuthToken(savedToken);
        setCurrentUser(savedUser);
      } catch {
        // ignore corrupted auth state
      }
    }
  }, []);

  useEffect(() => {
    if (authToken) {
      void loadSessionsFromServer(authToken);
    }
  }, []);

  const loadSessionsFromServer = async (token: string) => {
    setLoadingSessions(true);
    try {
      const res = await fetch(`${API_BASE}/api/sessions`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const payload = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error((payload && (payload as any).message) || 'Failed to load sessions');
      }

      const data = (payload || []) as SessionRecord[];
      setSessions(data);
      persistSessions(data);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Failed to fetch sessions', error);
    } finally {
      setLoadingSessions(false);
    }
  };

  const recordKeystroke = (
    kind: KeystrokeEventType,
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    const nowPerf = performance.now();
    const last = lastEventTimeRef.current;
    const dt = last == null ? null : nowPerf - last;

    
    const isCharKey =
      event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;

    const sample: KeystrokeSample = {
      t: Date.now(),
      dt,
      kind,
      isCharKey,
    };

    lastEventTimeRef.current = nowPerf;
    setKeystrokes((prev) => [...prev, sample]);
  };

  const handleCopy = async () => {
    if (!content.trim()) return;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(content);
      } else if (textareaRef.current) {
        textareaRef.current.select();
        document.execCommand('copy');
        textareaRef.current.setSelectionRange(content.length, content.length);
      }
    } catch {
      
    }
  };

  const handleSave = () => {
    if (!content.trim()) return;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    const now = new Date();
    const stamp = now
      .toISOString()
      .replace(/[:]/g, '')
      .replace(/[-]/g, '')
      .slice(0, 15);

    link.href = url;
    link.download = `vi-notes-session-${stamp}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const lastSample = keystrokes[keystrokes.length - 1] ?? null;
  const totalPastedChars = pastes.reduce((sum, sample) => sum + sample.length, 0);

  const handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const text = event.clipboardData.getData('text/plain') ?? '';

    setPastes((prev) => [
      ...prev,
      {
        t: Date.now(),
        length: text.length,
      },
    ]);

    // Let the browser perform the actual paste into the textarea
  };

  const handleSaveSession = async () => {
    if (!content.trim() && keystrokes.length === 0 && pastes.length === 0) return;

    if (!authToken) {
      setAuthMessage('Please log in or register to save sessions to the cloud. Falling back to local-only save.');

      const now = new Date();
      const id = `session-${now.getTime()}`;
      const localRecord: SessionRecord = {
        id,
        createdAt: now.toISOString(),
        content,
        keystrokes,
        pastes,
        userId: 'local-user',
      };

      const updatedLocal = [...sessions, localRecord];
      setSessions(updatedLocal);
      persistSessions(updatedLocal);
      setSelectedSessionId(localRecord.id);
      return;
    }

    setSavingSession(true);
    try {
      const res = await fetch(`${API_BASE}/api/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ content, keystrokes, pastes }),
      });

      const payload = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error((payload && (payload as any).message) || 'Failed to save session');
      }

      const saved = payload as SessionRecord;
      const updated = [...sessions, saved];
      setSessions(updated);
      persistSessions(updated);
      setSelectedSessionId(saved.id);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Failed to save session', error);
      setAuthMessage('Failed to save session to server. It may still be saved locally.');
    } finally {
      setSavingSession(false);
    }
  };

  const handleLoadSession = (id: string) => {
    const found = sessions.find((s) => s.id === id);
    if (!found) return;

    setSelectedSessionId(id);
    setContent(found.content);
    setKeystrokes(found.keystrokes);
    setPastes(found.pastes);
  };

  const handleAuthSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthMessage('Email and password are required');
      return;
    }

    setAuthMessage(null);

    try {
      const res = await fetch(`${API_BASE}/api/auth/${authMode}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: authEmail.trim(), password: authPassword }),
      });

      const payload = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error((payload && (payload as any).message) || 'Authentication failed');
      }

      const data = payload as AuthResponse;
      setAuthToken(data.token);
      setCurrentUser(data.user);
      localStorage.setItem(AUTH_TOKEN_KEY, data.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.user));
      setAuthMessage(authMode === 'login' ? 'Logged in successfully' : 'Registered and logged in successfully');
      setAuthPassword('');
      void loadSessionsFromServer(data.token);
    } catch (error: any) {
      setAuthMessage(error?.message || 'Authentication failed');
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    setCurrentUser(null);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    setAuthMessage('Logged out');
  };

  return (
    <div className="app-root">
      <header className="app-header">
        <button
          type="button"
          className="user-icon-button"
          aria-label={currentUser ? 'Open account settings' : 'Login or register'}
          onClick={() => setView('account')}
        >
          {currentUser ? currentUser.email.charAt(0).toUpperCase() : 'U'}
        </button>
        <div className="brand-row">
          <div className="brand-mark" aria-hidden="true" />
          <div className="brand-text">
            <h1 className="app-title">Vi-Notes</h1>
            <p className="app-subtitle">Keystroke-aware writing editor</p>
          </div>
        </div>
        <p className="app-tagline">
          We record timing between key presses and releases, never the characters
          themselves.
        </p>
      </header>
      {view === 'editor' ? (
        <main className="editor-shell">
          <section className="editor-panel" aria-label="Writing editor">
          <header className="editor-header">
            <div>
              <h2 className="editor-title">Current draft</h2>
              <p className="editor-description">
                Type as you normally would. Timing samples are captured in the
                background to study writing behaviour later.
              </p>
            </div>
            <div className="editor-stats">
              <span className="editor-pill">
                Events: {keystrokes.length}
              </span>
              {lastSample && lastSample.dt != null && (
                <span className="editor-pill editor-pill-muted">
                  Δt: {lastSample.dt.toFixed(0)} ms
                </span>
              )}
              {pastes.length > 0 && (
                <span className="editor-pill editor-pill-muted">
                  Pastes: {pastes.length} · {totalPastedChars} chars
                </span>
              )}
              {sessions.length > 0 && (
                <span className="editor-pill editor-pill-muted">
                  Sessions saved: {sessions.length}
                </span>
              )}
            </div>
          </header>

          <div className="editor-actions">
            <button
              type="button"
              className="editor-button editor-button-secondary"
              onClick={handleCopy}
            >
              Copy text
            </button>
            <button
              type="button"
              className="editor-button editor-button-primary"
              onClick={handleSave}
            >
              Save as file
            </button>
            <button
              type="button"
              className="editor-button editor-button-secondary"
              onClick={handleSaveSession}
              disabled={savingSession}
            >
              {savingSession ? 'Saving…' : 'Save session'}
            </button>
          </div>

          <textarea
            className="editor-input"
            ref={textareaRef}
            spellCheck
            autoFocus
            placeholder="Start writing your content here..."
            value={content}
            onChange={(event) => setContent(event.target.value)}
            onKeyDown={(event) => recordKeystroke('down', event)}
            onKeyUp={(event) => recordKeystroke('up', event)}
            onPaste={handlePaste}
          />
          </section>
          {sessions.length > 0 && (
            <aside className="sessions-panel" aria-label="Saved sessions">
            <h3 className="sessions-title">Sessions</h3>
            <ul className="sessions-list">
              {sessions
                .slice()
                .reverse()
                .map((session) => {
                  const isActive = session.id === selectedSessionId;
                  const created = new Date(session.createdAt);
                  const label = created.toLocaleString(undefined, {
                    hour: '2-digit',
                    minute: '2-digit',
                    day: '2-digit',
                    month: 'short',
                  });

                  const preview = session.content.trim().slice(0, 40) || 'Empty session';

                  return (
                    <li key={session.id}>
                      <button
                        type="button"
                        className={
                          'session-item' + (isActive ? ' session-item-active' : '')
                        }
                        onClick={() => handleLoadSession(session.id)}
                      >
                        <span className="session-label">{label}</span>
                        <span className="session-preview">{preview}</span>
                      </button>
                    </li>
                  );
                })}
            </ul>
            </aside>
          )}
        </main>
      ) : (
        <main className="auth-shell" aria-label="Account">
          <section className="auth-card">
            <header className="auth-card-header">
              <h2 className="auth-title">{authMode === 'login' ? 'Login' : 'Create account'}</h2>
              <p className="auth-subtitle">
                {authMode === 'login'
                  ? 'Sign in to sync your writing sessions to the cloud.'
                  : 'Create an account to keep your sessions backed up.'}
              </p>
            </header>
            <form className="auth-form" onSubmit={handleAuthSubmit}>
              <div className="auth-fields">
                <label className="auth-label">
                  Email
                  <input
                    type="email"
                    className="auth-input"
                    placeholder="you@example.com"
                    value={authEmail}
                    onChange={(event) => setAuthEmail(event.target.value)}
                  />
                </label>
                <label className="auth-label">
                  Password
                  <input
                    type="password"
                    className="auth-input"
                    placeholder="Password"
                    value={authPassword}
                    onChange={(event) => setAuthPassword(event.target.value)}
                  />
                </label>
                <div className="auth-mode-row">
                  <label className="auth-toggle-label">
                    Mode
                    <select
                      className="auth-select"
                      value={authMode}
                      onChange={(event) =>
                        setAuthMode(
                          event.target.value === 'register' ? 'register' : 'login'
                        )
                      }
                    >
                      <option value="login">Login</option>
                      <option value="register">Register</option>
                    </select>
                  </label>
                  {currentUser && (
                    <button
                      type="button"
                      className="editor-button editor-button-secondary auth-logout-button"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  )}
                </div>
              </div>
              {authMessage && <p className="auth-message">{authMessage}</p>}
              {loadingSessions && (
                <p className="auth-message">Loading sessions from server…</p>
              )}
              <div className="auth-actions">
                <button
                  type="button"
                  className="editor-button editor-button-secondary"
                  onClick={() => setView('editor')}
                >
                  Back to editor
                </button>
                <button type="submit" className="editor-button editor-button-primary">
                  {authMode === 'login' ? 'Login' : 'Register'}
                </button>
              </div>
            </form>
          </section>
        </main>
      )}
    </div>
  );
};
