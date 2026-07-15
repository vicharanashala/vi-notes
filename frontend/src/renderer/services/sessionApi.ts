import type {
  WritingSessionDetail,
  WritingSessionPayload,
  WritingSessionSummary
} from "../types/session";
import type { SessionReport } from "../types/report";

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:3001";

type ApiErrorResponse = {
  error?: string;
};

type CreateSessionResponse = {
  id?: string;
  error?: string;
};

type ListSessionsResponse = {
  sessions?: WritingSessionSummary[];
  error?: string;
};

type GetSessionResponse = {
  session?: WritingSessionDetail;
  error?: string;
};

const parseJson = async <T>(response: Response): Promise<T> => {
  try {
    return (await response.json()) as T;
  } catch {
    return {} as T;
  }
};

export const createWritingSession = async (token: string, payload: WritingSessionPayload) => {
  const response = await fetch(`${API_BASE}/sessions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  const data = await parseJson<CreateSessionResponse>(response);
  if (!response.ok || !data.id) {
    throw new Error(data.error ?? "Failed to create session.");
  }

  return data.id;
};

export const updateWritingSession = async (
  token: string,
  sessionId: string,
  payload: WritingSessionPayload
) => {
  const response = await fetch(`${API_BASE}/sessions/${sessionId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const data = await parseJson<ApiErrorResponse>(response);
    throw new Error(data.error ?? "Failed to update session.");
  }
};

export const listWritingSessions = async (token: string) => {
  const response = await fetch(`${API_BASE}/sessions`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const data = await parseJson<ListSessionsResponse>(response);
  if (!response.ok || !data.sessions) {
    throw new Error(data.error ?? "Failed to load sessions.");
  }

  return data.sessions;
};

export const getWritingSession = async (token: string, sessionId: string) => {
  const response = await fetch(`${API_BASE}/sessions/${sessionId}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const data = await parseJson<GetSessionResponse>(response);
  if (!response.ok || !data.session) {
    throw new Error(data.error ?? "Failed to load session.");
  }

  return data.session;
};

export const getSessionReport = async (token: string, sessionId: string) => {
  const response = await fetch(`${API_BASE}/sessions/${sessionId}/report`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const data = await parseJson<{ report?: SessionReport; error?: string }>(response);
  if (!response.ok || !data.report) {
    throw new Error(data.error ?? "Failed to generate report.");
  }

  return data.report;
};

export const deleteWritingSession = async (token: string, sessionId: string) => {
  const response = await fetch(`${API_BASE}/sessions/${sessionId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!response.ok) {
    const data = await parseJson<ApiErrorResponse>(response);
    throw new Error(data.error ?? "Failed to delete session.");
  }
};

export type TrainingResult = {
  status: string;
  metrics: {
    samples: number;
    trainSamples: number;
    testSamples: number;
    trainAccuracy: number;
    testAccuracy: number;
    trainLoss: number;
    testLoss: number;
    positiveRate: number;
  };
  version: string;
};

export const trainMlModelApi = async (token: string): Promise<TrainingResult> => {
  const response = await fetch(`${API_BASE}/sessions/ml/train`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!response.ok) {
    const data = await parseJson<ApiErrorResponse>(response);
    throw new Error(data.error ?? "Failed to train ML model.");
  }

  const data = await response.json();
  return data as TrainingResult;
};
