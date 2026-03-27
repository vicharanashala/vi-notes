import { useEffect, useState } from "react";
import { getMe } from "./api/client";
import AuthForm from "./components/AuthForm";
import EditorWorkspace from "./components/EditorWorkspace";

type AuthState = {
  email: string;
  token: string;
} | null;

const AUTH_STORAGE_KEY = "vi-notes-auth";

export default function App() {
  const [auth, setAuth] = useState<AuthState>(() => {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as { email: string; token: string };
      if (parsed?.token && parsed?.email) {
        return parsed;
      }
    } catch (_error) {
      return null;
    }

    return null;
  });

  const [checkingAuth, setCheckingAuth] = useState(Boolean(auth));

  useEffect(() => {
    if (!auth) {
      setCheckingAuth(false);
      return;
    }

    const token = auth.token;

    let active = true;

    async function verifyToken() {
      try {
        const profile = await getMe(token);
        if (!active) {
          return;
        }

        const nextAuth = { email: profile.user.email, token };
        setAuth(nextAuth);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth));
      } catch (_error) {
        if (!active) {
          return;
        }
        setAuth(null);
        localStorage.removeItem(AUTH_STORAGE_KEY);
      } finally {
        if (active) {
          setCheckingAuth(false);
        }
      }
    }

    void verifyToken();

    return () => {
      active = false;
    };
  }, [auth?.token]);

  function handleAuthSuccess(data: { email: string; token: string }) {
    setAuth(data);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data));
  }

  function handleLogout() {
    setAuth(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  if (checkingAuth) {
    return <main className="app-shell">Verifying account...</main>;
  }

  return (
    <main className="app-shell">
      {!auth ? (
        <AuthForm onSuccess={handleAuthSuccess} />
      ) : (
        <EditorWorkspace token={auth.token} email={auth.email} onLogout={handleLogout} />
      )}
    </main>
  );
}
