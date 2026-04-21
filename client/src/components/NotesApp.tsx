/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useMemo, useState } from "react";
import Editor from "./Editor";
import type { Note } from "../types/note";

const NOTES_STORAGE_KEY = "vi-notes-notes";

const generateNoteId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const NotesApp = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    const rawNotes = localStorage.getItem(NOTES_STORAGE_KEY);
    const storedNotes: Note[] = rawNotes ? JSON.parse(rawNotes) : [];
    setNotes(storedNotes);
    if (storedNotes.length > 0) {
      setActiveNoteId(storedNotes[0].id);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    if (notes.length === 0) {
      createNote();
    }
  }, [notes.length]);

  const activeNote = useMemo(
    () => notes.find((note) => note.id === activeNoteId) ?? null,
    [notes, activeNoteId]
  );

  const createNote = () => {
    const newNote: Note = {
      id: generateNoteId(),
      title: `Note ${notes.length + 1}`,
      content: "",
      userId: `vi-notes-user-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setNotes((current) => [newNote, ...current]);
    setActiveNoteId(newNote.id);
  };

  const updateNote = (noteId: string, patch: Partial<Note>) => {
    setNotes((current) =>
      current.map((note) =>
        note.id === noteId ? { ...note, ...patch, updatedAt: new Date().toISOString() } : note
      )
    );
  };

  const startSession = async (note: Note) => {
    if (note.sessionId || note.savedAt) return;

    try {
      const response = await fetch("http://localhost:5000/session/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: note.userId }),
      });

      if (!response.ok) {
        throw new Error(`Session start failed: ${response.status}`);
      }

      const data = await response.json();
      updateNote(note.id, { sessionId: data.sessionId });
      setSyncError(null);
    } catch (err) {
      setSyncError("Unable to initialize new note session. Check backend connectivity.");
    }
  };

  const handleActivateNote = (noteId: string) => {
    setActiveNoteId(noteId);
  };

  useEffect(() => {
    if (activeNote && !activeNote.sessionId && !activeNote.savedAt) {
      void startSession(activeNote);
    }
  }, [activeNote]);

  const saveNote = async () => {
    if (!activeNote) return;
    if (!activeNote.sessionId) {
      setReportError("This note is not yet tied to an analysis session.");
      return;
    }

    setIsSaving(true);
    setReportError(null);

    try {
      const endResponse = await fetch("http://localhost:5000/session/end", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: activeNote.sessionId, content: activeNote.content }),
      });

      if (!endResponse.ok) {
        throw new Error(`Session end failed: ${endResponse.status}`);
      }

      updateNote(activeNote.id, { savedAt: new Date().toISOString() });
      setSyncError(null);
    } catch (err) {
      setReportError("Failed to save note. Try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const loadReport = async (note: Note) => {
    if (!note.sessionId) {
      setReportError("This note has no analysis session yet.");
      return;
    }

    setIsSaving(true);
    setReportError(null);

    try {
      const reportResponse = await fetch(`http://localhost:5000/report/${note.sessionId}`);
      if (!reportResponse.ok) {
        throw new Error(`Report fetch failed: ${reportResponse.status}`);
      }

      const reportData = await reportResponse.json();
      updateNote(note.id, { report: reportData.report });
      setSyncError(null);
    } catch (err) {
      setReportError("Unable to load note details from the server.");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteNote = (noteId: string) => {
    setNotes((current) => current.filter((note) => note.id !== noteId));
    if (activeNoteId === noteId) {
      setActiveNoteId(notes.find((note) => note.id !== noteId)?.id ?? null);
    }
  };

  return (
    <div style={{ display: "grid", gap: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Notes</h2>
        <button onClick={createNote} style={{ padding: "10px 16px" }}>
          + New Note
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "24px" }}>
        <aside style={{ border: "1px solid #ddd", borderRadius: "12px", padding: "16px", background: "#fafafa" }}>
          <div style={{ marginBottom: "12px", color: "#555" }}>
            Saved notes are persisted locally in your browser.
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {notes.map((note) => (
              <div
                key={note.id}
                style={{
                  padding: "12px",
                  borderRadius: "10px",
                  border: note.id === activeNoteId ? "2px solid #4f46e5" : "1px solid #ddd",
                  background: note.id === activeNoteId ? "#eef2ff" : "#fff",
                  cursor: "pointer",
                }}
                onClick={() => handleActivateNote(note.id)}
              >
                <strong>{note.title}</strong>
                <div style={{ fontSize: "12px", color: "#666", marginTop: "4px" }}>
                  {note.savedAt ? "Saved" : "Editing"} · {new Date(note.createdAt).toLocaleString()}
                </div>
                <div style={{ marginTop: "8px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      loadReport(note);
                    }}
                    style={{ fontSize: "12px", padding: "6px 10px" }}
                  >
                    View details
                  </button>
                  {note.savedAt && (
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        const { savedAt, sessionId, report, ...noteData } = note;
                        updateNote(note.id, { ...noteData, savedAt: undefined, sessionId: undefined, report: undefined });
                      }}
                      style={{ fontSize: "12px", padding: "6px 10px", color: "#059669" }}
                    >
                      Edit
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      deleteNote(note.id);
                    }}
                    style={{ fontSize: "12px", padding: "6px 10px", color: "#b91c1c" }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </aside>

        <section>
          {syncError && (
            <div style={{ marginBottom: "16px", color: "#b91c1c" }}>{syncError}</div>
          )}
          {activeNote ? (
            <>
              <Editor
                note={activeNote}
                onTitleChange={(title) => updateNote(activeNote.id, { title })}
                onContentChange={(content) => updateNote(activeNote.id, { content })}
              />

              <div style={{ marginTop: "16px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <button
                  onClick={saveNote}
                  disabled={isSaving || !activeNote.sessionId || !!activeNote.savedAt}
                  style={{ padding: "10px 16px" }}
                >
                  {activeNote.savedAt ? "Saved" : "Save Note"}
                </button>
              </div>

              {reportError && (
                <div style={{ marginTop: "12px", color: "#b91c1c" }}>{reportError}</div>
              )}

              {activeNote.report && (
                <div
                  style={{
                    marginTop: "24px",
                    padding: "18px",
                    borderRadius: "12px",
                    border: "1px solid #ddd",
                    background: "#fff",
                  }}
                >
                  <h3 style={{ marginTop: 0 }}>Note Details</h3>
                  <div style={{ marginBottom: "12px" }}>
                    <strong>Authenticity:</strong> {activeNote.report.analysis?.detection?.confidence || "unknown"}
                  </div>
                  <div style={{ marginBottom: "12px" }}>
                    <strong>Explanation:</strong> {activeNote.report.analysis?.detection?.explanation || "No explanation available"}
                  </div>
                  <div style={{ marginBottom: "12px" }}>
                    <strong>Session duration:</strong> {Math.round(activeNote.report.sessionInfo.duration / 1000)}s
                  </div>
                  <div style={{ marginBottom: "12px" }}>
                    <strong>Event count:</strong> {activeNote.report.sessionInfo.eventCount}
                  </div>
                  <pre
                    style={{
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                      background: "#f8fafc",
                      padding: "12px",
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                    }}
                  >
                    {JSON.stringify(
                      (() => {
                        const { baselineComparison, overallRisk, confidence, ...filtered } = activeNote.report.analysis || {};
                        return filtered;
                      })(),
                      null,
                      2
                    )}
                  </pre>
                </div>
              )}
            </>
          ) : (
            <div style={{ padding: "24px", border: "1px solid #ddd", borderRadius: "12px", background: "#fff" }}>
              Select or create a note to begin writing.
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default NotesApp;
