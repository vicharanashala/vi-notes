import { useEffect, useState } from "react";
import { fetchWritingSessions } from "./api/sessions";
import { AuthForm } from "./components/AuthForm";
import { Editor } from "./components/Editor";
import { SessionHistory } from "./components/SessionHistory";
import { Toast } from "./components/Toast";
import { useAuth } from "./contexts/AuthContext";
import { useToast } from "./hooks/useToast";
import { SessionRecord } from "./types";

function App() {
  const { token, email, logout } = useAuth();
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const { toasts, addToast, removeToast } = useToast();

  async function loadSessions() {
    if (!token) {
      setSessions([]);
      return;
    }

    setLoading(true);
    try {
      const data = await fetchWritingSessions();
      setSessions(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <main className="app-shell">
      <header>
        <h1>Vi-Notes</h1>
        <p className="subtle-text">Human-authentic writing verification with keystroke metadata</p>
      </header>

      {!token && <AuthForm />}

      {token && (
        <>
          <section className="panel">
            <p>
              Logged in as <strong>{email}</strong>
            </p>
            <button className="secondary-button" onClick={logout}>
              Logout
            </button>
          </section>

          <Editor onSaved={loadSessions} />
          <SessionHistory sessions={sessions} loading={loading} onSessionDeleted={loadSessions} />
        </>
      )}

      <Toast toasts={toasts} onRemove={removeToast} />
    </main>
  );
}

export default App;
