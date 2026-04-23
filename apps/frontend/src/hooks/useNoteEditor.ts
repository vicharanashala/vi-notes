import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { Note } from "@/types/notes";
import { ENV } from "@/env";

interface UseNoteEditorReturn {
  note: Note | null;
  loading: boolean;
  error: string | null;
}

interface LoadNoteResponse {
  note?: Note;
  error?: string;
}

export function useNoteEditor(): UseNoteEditorReturn {
  const { noteId } = useParams<{ noteId: string }>();
  const navigate = useNavigate();

  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadNote() {
      if (!noteId) {
        setError("No note ID provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`${ENV.VITE_BACKEND_URL}/api/notes/${noteId}`, {
          credentials: "include",
        });

        if (!response.ok) {
          if (response.status === 404) {
            setError("Note not found");
          } else if (response.status === 401) {
            setError("Unauthorized. Please log in again.");
            void navigate("/signin");
          } else if (response.status === 400) {
            setError("Invalid note ID");
          } else {
            throw new Error(`Failed to load note`);
          }
        }

        const data = (await response.json()) as LoadNoteResponse;
        if (data.error) {
          throw new Error(data.error);
        }
        if (data.note?.id !== noteId) {
          throw new Error("Note not found");
        }

        setNote(data.note);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load note";
        setError(message);
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    void loadNote();
  }, [noteId, navigate]);

  return { note, loading, error };
}
