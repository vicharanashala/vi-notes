import React, { useState, useEffect, useRef } from "react";
import { Note } from "../services/notes";
import "../styles/notes.css";

interface NoteFormProps {
  note?: Note;
  onSave: (title: string, content: string) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

interface PasteEvent {
  timestamp: Date;
  textLength: number;
  contentBefore: string;
}

const NoteForm: React.FC<NoteFormProps> = ({
  note,
  onSave,
  onCancel,
  loading = false,
}) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [pasteEvents, setPasteEvents] = useState<PasteEvent[]>([]);
  const [showPasteIndicator, setShowPasteIndicator] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
    }
  }, [note]);

  // Detect paste events in content textarea
  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    
    // Get pasted text from clipboard
    const pastedText = e.clipboardData.getData("text/plain");
    const pastedLength = pastedText.length;
    
    // Create paste event record
    const newPasteEvent: PasteEvent = {
      timestamp: new Date(),
      textLength: pastedLength,
      contentBefore: content,
    };
    
    // Add to paste events history
    setPasteEvents((prev) => [...prev, newPasteEvent]);
    
    // Show paste indicator
    setShowPasteIndicator(true);
    setTimeout(() => setShowPasteIndicator(false), 2000);
    
    // Insert pasted text into content
    const textarea = contentRef.current;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newContent =
        content.substring(0, start) + pastedText + content.substring(end);
      setContent(newContent);
      
      // Move cursor to end of pasted text
      setTimeout(() => {
        if (textarea) {
          textarea.selectionStart = textarea.selectionEnd = start + pastedLength;
          textarea.focus();
        }
      }, 0);
    }
    
    // Log paste activity to console for analysis
    console.log("Paste Detected:", {
      timestamp: newPasteEvent.timestamp.toISOString(),
      textPastedLength: pastedLength,
      pastedContent: pastedText.substring(0, 100) + (pastedText.length > 100 ? "..." : ""),
      totalPastesInThisNote: pasteEvents.length + 1,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !content.trim()) {
      setError("Please fill in all fields");
      return;
    }

    try {
      // Send paste analysis data with note
      const analysisData = {
        totalPastesDetected: pasteEvents.length,
        totalTextPasted: pasteEvents.reduce((sum, event) => sum + event.textLength, 0),
        pasteEvents: pasteEvents.map((event) => ({
          timestamp: event.timestamp.toISOString(),
          textLength: event.textLength,
        })),
      };

      // Log to console
      if (pasteEvents.length > 0) {
        console.log("Note Save - Content Analysis:", analysisData);
      }

      await onSave(title, content);
    } catch (err: any) {
      setError(err.message || "Error saving note");
    }
  };

  const getPasteStats = () => {
    if (pasteEvents.length === 0) return null;
    const totalTextPasted = pasteEvents.reduce((sum, event) => sum + event.textLength, 0);
    return {
      pasteCount: pasteEvents.length,
      totalTextPasted,
    };
  };

  const stats = getPasteStats();

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{note ? "Edit Note" : "Create New Note"}</h2>
          <button
            className="close-btn"
            onClick={onCancel}
            type="button"
          >
            ×
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {showPasteIndicator && (
          <div className="alert alert-info">
            ✓ Text pasted successfully! ({pasteEvents[pasteEvents.length - 1]?.textLength} characters)
          </div>
        )}

        {stats && (
          <div className="alert alert-info">
            📊 Content Analysis: {stats.pasteCount} paste(s) detected, {stats.totalTextPasted} characters pasted
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="title">Title</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter note title"
            />
          </div>

          <div className="input-group">
            <label htmlFor="content">Content</label>
            <textarea
              ref={contentRef}
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onPaste={handlePaste}
              placeholder="Enter note content (paste detection enabled)"
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Note"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NoteForm;
