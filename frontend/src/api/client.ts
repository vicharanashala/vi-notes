const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5001/api";

export type AuthResponse = {
  message: string;
  token: string;
  user: {
    id: string;
    email: string;
    createdAt: string;
  };
};

export type ProfileResponse = {
  user: {
    id: string;
    email: string;
    createdAt: string;
  };
};

export type TypingEventPayload = {
  eventType: "keyDown" | "keyHold" | "paste";
  keyType?: "printable" | "special";
  interKeyDelayMs?: number;
  keyHoldMs?: number;
  pastedLength?: number;
  occurredAt: string;
};

export type SessionSummary = {
  id: string;
  title: string;
  startedAt: string;
  endedAt: string | null;
  updatedAt: string;
  contentLength: number;
  typingEventCount: number;
};

export type SessionDetail = {
  id: string;
  title: string;
  content: string;
  startedAt: string;
  endedAt: string | null;
  createdAt: string;
  updatedAt: string;
  typingEventCount: number;
};

type AuthPayload = {
  email: string;
  password: string;
};

type CreateSessionPayload = {
  title: string;
  content: string;
};

type UpdateSessionPayload = {
  title?: string;
  content?: string;
  events?: TypingEventPayload[];
  endSession?: boolean;
};

async function request<T>(path: string, options?: RequestInit, token?: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message ?? "Request failed");
  }

  return data as T;
}

export async function register(payload: AuthPayload) {
  return request<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function login(payload: AuthPayload) {
  return request<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getMe(token: string) {
  return request<ProfileResponse>("/auth/me", undefined, token);
}

export async function createSession(token: string, payload: CreateSessionPayload) {
  return request<{ message: string; session: SessionSummary }>(
    "/sessions",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    token
  );
}

export async function updateSession(token: string, id: string, payload: UpdateSessionPayload) {
  return request<{ message: string; session: SessionSummary }>(
    `/sessions/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
    token
  );
}

export async function getSessions(token: string) {
  return request<{ sessions: SessionSummary[] }>("/sessions", undefined, token);
}

export async function getSessionById(token: string, id: string) {
  return request<{ session: SessionDetail }>(`/sessions/${id}`, undefined, token);
}
