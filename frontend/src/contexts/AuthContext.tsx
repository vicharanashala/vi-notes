import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { login as loginApi, signup as signupApi } from "../api/auth";
import { setAuthToken } from "../api/client";

interface AuthState {
  token: string | null;
  email: string | null;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TOKEN_KEY = "vi_notes_token";
const EMAIL_KEY = "vi_notes_email";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [email, setEmail] = useState<string | null>(() => localStorage.getItem(EMAIL_KEY));

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  async function login(emailInput: string, password: string): Promise<void> {
    const response = await loginApi(emailInput, password);
    setToken(response.token);
    setEmail(response.user.email);
    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(EMAIL_KEY, response.user.email);
    setAuthToken(response.token);
  }

  async function signup(emailInput: string, password: string): Promise<void> {
    const response = await signupApi(emailInput, password);
    setToken(response.token);
    setEmail(response.user.email);
    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(EMAIL_KEY, response.user.email);
    setAuthToken(response.token);
  }

  function logout() {
    setToken(null);
    setEmail(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EMAIL_KEY);
    setAuthToken(null);
  }

  const value = useMemo(
    () => ({
      token,
      email,
      login,
      signup,
      logout
    }),
    [token, email]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
