import React, { useEffect, useState } from "react";
import {
  getNotes,
  createNote,
  updateNote,
  deleteNote,
  Note,
} from "../services/notes";
import NoteForm from "./NoteForm";
import "../styles/notes.css";

const NotesPage: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | undefined>(undefined);
  const [error, setError] = useState("");

  const fetchNotes = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getNotes();
      setNotes(data);
    } catch (err: any) {
      setError(err.message || "Failed to fetch notes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleSaveNote = async (title: string, content: string) => {
    setFormLoading(true);
    try {
      if (selectedNote) {
        await updateNote(selectedNote._id, title, content);
      } else {
        await createNote(title, content);
      }
      setShowForm(false);
      setSelectedNote(undefined);
      fetchNotes();
    } catch (err: any) {
      setError(err.message || "Failed to save note");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this note?")) {
      try {
        await deleteNote(id);
        fetchNotes();
      } catch (err: any) {
        setError(err.message || "Failed to delete note");
      }
    }
  };

  const handleEditNote = (note: Note) => {
    setSelectedNote(note);
    setShowForm(true);
  };

  const handleCreateNew = () => {
    setSelectedNote(undefined);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setSelectedNote(undefined);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="notes-container">
      <div className="notes-header">
        <h1>📝 My Notes</h1>
        <button className="create-btn" onClick={handleCreateNew}>
          + Create Note
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          Loading your notes...
        </div>
      ) : notes.length === 0 ? (
        <div className="empty-state">
          <h2>No notes yet</h2>
          <p>Create your first note to get started!</p>
        </div>
      ) : (
        <div className="notes-grid">
          {notes.map((note) => (
            <div key={note._id} className="note-card">
              <h3>{note.title}</h3>
              <p>{note.content}</p>
              <div className="note-date">{formatDate(note.updatedAt)}</div>
              <div className="note-actions">
                <button
                  className="btn-edit btn-sm"
                  onClick={() => handleEditNote(note)}
                >
                  Edit
                </button>
                <button
                  className="btn-delete btn-sm"
                  onClick={() => handleDeleteNote(note._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <NoteForm
          note={selectedNote}
          onSave={handleSaveNote}
          onCancel={handleCloseForm}
          loading={formLoading}
        />
      )}
    </div>
  );
};

export default NotesPage;
