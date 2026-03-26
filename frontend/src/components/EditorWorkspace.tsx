import { ClipboardEvent, KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createSession,
  getSessionById,
  getSessions,
  SessionDetail,
  SessionSummary,
  TypingEventPayload,
  updateSession,
} from "../api/client";

type EditorWorkspaceProps = {
  token: string;
  email: string;
  onLogout: () => void;
};

type PendingKeyDown = {
  downPerf: number;
  keyType: "printable" | "special";
};

export default function EditorWorkspace({ token, email, onLogout }: EditorWorkspaceProps) {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [title, setTitle] = useState("Untitled Session");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusText, setStatusText] = useState("Not saved yet.");
  const [error, setError] = useState<string | null>(null);
  const [eventCount, setEventCount] = useState(0);
  const [pasteCount, setPasteCount] = useState(0);

  const pendingEventsRef = useRef<TypingEventPayload[]>([]);
  const keyDownMapRef = useRef<Map<string, PendingKeyDown>>(new Map());
  const lastKeyDownPerfRef = useRef<number | null>(null);
  const dirtyRef = useRef(false);
  const latestContentRef = useRef("");
  const latestTitleRef = useRef("Untitled Session");

  latestContentRef.current = content;
  latestTitleRef.current = title;

  const stats = useMemo(() => {
    const words = content.trim() ? content.trim().split(/\s+/).length : 0;
    return {
      chars: content.length,
      words,
    };
  }, [content]);

  const refreshSessions = useCallback(async () => {
    const data = await getSessions(token);
    setSessions(data.sessions);
  }, [token]);

  const flushSession = useCallback(
    async (sessionId: string, options?: { endSession?: boolean; force?: boolean }) => {
      const events = pendingEventsRef.current;
      const shouldFlush = options?.force || dirtyRef.current || events.length > 0 || options?.endSession;

      if (!shouldFlush) {
        return;
      }

      setSaving(true);
      try {
        await updateSession(token, sessionId, {
          title: latestTitleRef.current,
          content: latestContentRef.current,
          events,
          endSession: options?.endSession ?? false,
        });
        pendingEventsRef.current = [];
        dirtyRef.current = false;
        setStatusText(options?.endSession ? "Session ended and saved." : "All changes saved.");
        await refreshSessions();
      } catch (saveError) {
        if (saveError instanceof Error) {
          setError(saveError.message);
        } else {
          setError("Failed to save session.");
        }
      } finally {
        setSaving(false);
      }
    },
    [refreshSessions, token]
  );

  async function handleCreateSession() {
    setError(null);
    try {
      const response = await createSession(token, {
        title: "Untitled Session",
        content: "",
      });
      setActiveSessionId(response.session.id);
      setTitle(response.session.title);
      setContent("");
      setEventCount(0);
      setPasteCount(0);
      pendingEventsRef.current = [];
      keyDownMapRef.current.clear();
      lastKeyDownPerfRef.current = null;
      dirtyRef.current = false;
      setStatusText("New session started.");
      await refreshSessions();
    } catch (createError) {
      if (createError instanceof Error) {
        setError(createError.message);
      } else {
        setError("Could not create session.");
      }
    }
  }

  async function loadSession(id: string) {
    setError(null);
    if (activeSessionId) {
      await flushSession(activeSessionId, { force: true });
    }

    try {
      const response = await getSessionById(token, id);
      const session: SessionDetail = response.session;
      setActiveSessionId(session.id);
      setTitle(session.title);
      setContent(session.content);
      setEventCount(0);
      setPasteCount(0);
      pendingEventsRef.current = [];
      keyDownMapRef.current.clear();
      lastKeyDownPerfRef.current = null;
      dirtyRef.current = false;
      setStatusText("Session loaded.");
    } catch (loadError) {
      if (loadError instanceof Error) {
        setError(loadError.message);
      } else {
        setError("Could not load session.");
      }
    }
  }

  function queueEvent(event: TypingEventPayload) {
    pendingEventsRef.current.push(event);
    setEventCount(prev => prev + 1);
    if (pendingEventsRef.current.length > 500) {
      pendingEventsRef.current.splice(0, pendingEventsRef.current.length - 500);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (!activeSessionId || event.repeat) {
      return;
    }

    const nowPerf = performance.now();
    const keyType = event.key.length === 1 ? "printable" : "special";

    if (lastKeyDownPerfRef.current != null) {
      queueEvent({
        eventType: "keyDown",
        keyType,
        interKeyDelayMs: Math.max(0, nowPerf - lastKeyDownPerfRef.current),
        occurredAt: new Date().toISOString(),
      });
    }

    lastKeyDownPerfRef.current = nowPerf;
    keyDownMapRef.current.set(event.code, { downPerf: nowPerf, keyType });
  }

  function handleKeyUp(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (!activeSessionId) {
      return;
    }

    const pending = keyDownMapRef.current.get(event.code);
    if (!pending) {
      return;
    }

    const holdMs = Math.max(0, performance.now() - pending.downPerf);
    queueEvent({
      eventType: "keyHold",
      keyType: pending.keyType,
      keyHoldMs: holdMs,
      occurredAt: new Date().toISOString(),
    });

    keyDownMapRef.current.delete(event.code);
  }

  function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    if (!activeSessionId) {
      return;
    }

    const pastedText = event.clipboardData.getData("text");
    queueEvent({
      eventType: "paste",
      pastedLength: pastedText.length,
      occurredAt: new Date().toISOString(),
    });
    setPasteCount(prev => prev + 1);
    setStatusText(`Paste detected (${pastedText.length} chars).`);
  }

  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        const data = await getSessions(token);
        if (!mounted) {
          return;
        }
        setSessions(data.sessions);

        if (data.sessions.length > 0) {
          const latestSessionId = data.sessions[0].id;
          const sessionResponse = await getSessionById(token, latestSessionId);
          if (!mounted) {
            return;
          }
          setActiveSessionId(sessionResponse.session.id);
          setTitle(sessionResponse.session.title);
          setContent(sessionResponse.session.content);
          setStatusText("Latest session loaded.");
        } else {
          setStatusText("Create a new writing session to begin.");
        }
      } catch (initError) {
        if (initError instanceof Error) {
          setError(initError.message);
        } else {
          setError("Failed to initialize workspace.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    init();

    return () => {
      mounted = false;
    };
  }, [token]);

  useEffect(() => {
    if (!activeSessionId) {
      return;
    }

    const intervalId = window.setInterval(() => {
      void flushSession(activeSessionId);
    }, 5000);

    return () => {
      clearInterval(intervalId);
    };
  }, [activeSessionId, flushSession]);

  if (loading) {
    return <div className="editor-shell">Loading workspace...</div>;
  }

  return (
    <div className="editor-shell">
      <aside className="session-panel">
        <div>
          <h2>Vi-Notes</h2>
          <p className="session-user">{email}</p>
        </div>

        <button type="button" onClick={handleCreateSession} className="secondary-btn">
          + New Session
        </button>

        <div className="session-list">
          {sessions.length === 0 ? <p className="hint-text">No saved sessions yet.</p> : null}
          {sessions.map((session) => (
            <button
              key={session.id}
              type="button"
              className={session.id === activeSessionId ? "session-item active" : "session-item"}
              onClick={() => void loadSession(session.id)}
            >
              <span>{session.title}</span>
              <small>{new Date(session.updatedAt).toLocaleString()}</small>
            </button>
          ))}
        </div>

        <button type="button" className="ghost-btn" onClick={onLogout}>
          Logout
        </button>
      </aside>

      <section className="editor-panel">
        {activeSessionId ? (
          <>
            <input
              className="title-input"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                dirtyRef.current = true;
                setStatusText("Unsaved changes...");
              }}
              placeholder="Session title"
            />
            <textarea
              className="writing-area"
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                dirtyRef.current = true;
                setStatusText("Unsaved changes...");
              }}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
              onPaste={handlePaste}
              placeholder="Start writing your content here..."
            />

            <div className="editor-footer">
              <div className="stats-row">
                <span>{stats.words} words</span>
                <span>{stats.chars} chars</span>
                <span style={{ color: pasteCount > 0 ? "#10b981" : "inherit" }}>{pasteCount} pastes</span>
                <span>{eventCount} events</span>
              </div>
              <div className="action-row">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => activeSessionId && void flushSession(activeSessionId, { force: true })}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Now"}
                </button>
                <button
                  type="button"
                  onClick={() => activeSessionId && void flushSession(activeSessionId, { force: true, endSession: true })}
                  disabled={saving}
                >
                  End Session
                </button>
              </div>
            </div>
            <p className="status-text">{statusText}</p>
            {error ? <p className="error-text">{error}</p> : null}
          </>
        ) : (
          <div className="empty-editor">
            <h3>Ready to write?</h3>
            <p>Create your first writing session to start using the editor.</p>
            <button type="button" onClick={handleCreateSession}>
              Start Writing
            </button>
            {error ? <p className="error-text">{error}</p> : null}
          </div>
        )}
      </section>
    </div>
  );
}
