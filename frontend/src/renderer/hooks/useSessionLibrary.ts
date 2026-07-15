import { useCallback, useEffect, useState } from "react";
import type { WritingSessionDetail, WritingSessionSummary } from "../types/session";
import { deleteWritingSession, getWritingSession, listWritingSessions, updateWritingSession } from "../services/sessionApi";

export const useSessionLibrary = (token: string | null, onUnauthorized?: () => void) => {
  const [sessions, setSessions] = useState<WritingSessionSummary[]>([]);
  const [selectedSession, setSelectedSession] = useState<WritingSessionDetail | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!token) {
      setSessions([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const results = await listWritingSessions(token);
      setSessions(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sessions.");
      if (err instanceof Error && err.message === "Unauthorized.") {
        onUnauthorized?.();
      }
    } finally {
      setLoading(false);
    }
  }, [token, onUnauthorized]);

  const selectSession = useCallback(
    async (id: string) => {
      if (!token) {
        return;
      }
      setSelectedSessionId(id);
      setDetailLoading(true);
      setError(null);
      try {
        const session = await getWritingSession(token, id);
        setSelectedSession(session);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load session.");
        if (err instanceof Error && err.message === "Unauthorized.") {
          onUnauthorized?.();
        }
      } finally {
        setDetailLoading(false);
      }
    },
    [token, onUnauthorized]
  );

  const clearSelection = useCallback(() => {
    setSelectedSession(null);
    setSelectedSessionId(null);
  }, []);

  const deleteSession = useCallback(
    async (id: string) => {
      if (!token) {
        return;
      }
      try {
        await deleteWritingSession(token, id);
        setSessions((current) => current.filter((s) => s.id !== id));
        if (selectedSessionId === id) {
          setSelectedSession(null);
          setSelectedSessionId(null);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to delete session.");
        if (err instanceof Error && err.message === "Unauthorized.") {
          onUnauthorized?.();
        }
      }
    },
    [token, selectedSessionId, onUnauthorized]
  );
  const updateSessionLabel = useCallback(
    async (id: string, label: "human" | "ai" | "unknown") => {
      if (!token || !selectedSession) {
        return;
      }
      try {
        const updatedPayload = {
          title: selectedSession.title,
          content: selectedSession.content,
          wordCount: selectedSession.wordCount,
          timingSummary: selectedSession.timingSummary,
          pasteSummary: selectedSession.pasteSummary,
          label
        };
        await updateWritingSession(token, id, updatedPayload);

        setSessions((current) =>
          current.map((s) => (s.id === id ? { ...s, label } : s))
        );
        setSelectedSession((current) =>
          current && current.id === id ? { ...current, label } : current
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update label.");
        if (err instanceof Error && err.message === "Unauthorized.") {
          onUnauthorized?.();
        }
      }
    },
    [token, selectedSession, onUnauthorized]
  );

  useEffect(() => {
    if (!token) {
      setSessions([]);
      clearSelection();
      setError(null);
      return;
    }
    refresh();
  }, [token, refresh, clearSelection]);

  return {
    sessions,
    selectedSession,
    selectedSessionId,
    loading,
    detailLoading,
    error,
    refresh,
    selectSession,
    clearSelection,
    deleteSession,
    updateSessionLabel
  };
};
