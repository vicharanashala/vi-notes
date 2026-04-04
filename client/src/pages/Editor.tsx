import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { createNote, getNote, saveNote } from "../api/notes";

export default function Editor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [noteId, setNoteId] = useState<string | null>(null);
  const [title, setTitle] = useState("Untitled");
  const [content, setContent] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [saveStatus, setSaveStatus] = useState("idle");
  const [isLoading, setIsLoading] = useState(true);

  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load or create note on mount
  useEffect(() => {
    const init = async () => {
      try {
        if (id) {
          const note = await getNote(id);
          setNoteId(note._id);
          setTitle(note.title);
          setContent(note.content);
          setWordCount(note.wordCount);
        } else {
          const note = await createNote();
          setNoteId(note._id);
          navigate(`/editor/${note._id}`, { replace: true });
        }
      } catch {
        navigate("/dashboard");
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, []);

  // Calculate word count
  const countWords = (text: string) => {
    const trimmed = text.trim();
    return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
  };

  // Auto save — 2 seconds after user stops typing
  const triggerAutoSave = (newTitle: string, newContent: string) => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    setSaveStatus("typing...");
    autoSaveTimer.current = setTimeout(async () => {
      if (!noteId) return;
      setSaveStatus("saving...");
      try {
        await saveNote(noteId, newTitle, newContent);
        setSaveStatus("saved ✓");
        setTimeout(() => setSaveStatus("idle"), 2000);
      } catch {
        setSaveStatus("save failed");
      }
    }, 2000);
  };

  // Handle title change
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    triggerAutoSave(e.target.value, content);
  };

  // Handle content change
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    setWordCount(countWords(e.target.value));
    triggerAutoSave(title, e.target.value);
  };

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--bg)",
        }}
      >
        <p
          style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}
        >
          Loading...
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Navbar */}
      <nav
        style={{
          height: "52px",
          borderBottom: "1px solid var(--border)",
          background: "var(--bg-card)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 1.5rem",
        }}
      >
        {/* Left */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span
            onClick={() => navigate("/dashboard")}
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "15px",
              color: "var(--text-primary)",
              cursor: "pointer",
              opacity: 0.8,
            }}
          >
            Vi-Notes
          </span>
          <span style={{ color: "var(--text-muted)" }}>/</span>
          <input
            value={title}
            onChange={handleTitleChange}
            style={{
              background: "transparent",
              border: "none",
              outline: "none",
              fontFamily: "var(--font-body)",
              fontSize: "14px",
              color: "var(--text-primary)",
              width: "200px",
            }}
            placeholder="Untitled"
          />
        </div>

        {/* Right */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "12px",
              color:
                saveStatus === "saved ✓"
                  ? "var(--accent)"
                  : "var(--text-muted)",
            }}
          >
            {saveStatus !== "idle" ? saveStatus : ""}
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "12px",
              color: "var(--text-muted)",
            }}
          >
            {wordCount} words
          </span>
          <button
            className="btn-ghost"
            onClick={() => navigate("/dashboard")}
            style={{ fontSize: "12px", padding: "5px 12px" }}
          >
            Dashboard
          </button>
        </div>
      </nav>

      {/* Editor body */}
      <div
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          padding: "3rem 1.5rem",
        }}
      >
        <div style={{ width: "100%", maxWidth: "680px" }}>
          {/* Title */}
          <input
            value={title}
            onChange={handleTitleChange}
            placeholder="Untitled"
            style={{
              width: "100%",
              background: "transparent",
              border: "none",
              outline: "none",
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "32px",
              color: "var(--text-primary)",
              letterSpacing: "-1px",
              marginBottom: "1.5rem",
            }}
          />

          {/* Divider */}
          <div
            style={{
              borderBottom: "1px solid var(--border)",
              marginBottom: "2rem",
            }}
          />

          {/* Textarea */}
          <textarea
            value={content}
            onChange={handleContentChange}
            placeholder="Start writing here..."
            style={{
              width: "100%",
              minHeight: "60vh",
              background: "transparent",
              border: "none",
              outline: "none",
              resize: "none",
              fontFamily: "var(--font-body)",
              fontSize: "17px",
              lineHeight: "1.85",
              color: "var(--text-primary)",
              caretColor: "var(--accent)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
