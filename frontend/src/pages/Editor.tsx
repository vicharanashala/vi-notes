import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/editor.css";

const Editor: React.FC = () => {
  const navigate = useNavigate();
  const [content, setContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleSave = async () => {
    if (!content.trim()) return;

    setIsSaving(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${process.env.API_URL}/api/session/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          content,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!res.ok) throw new Error("Failed to save");

      setLastSaved(new Date());
    } catch (error) {
      console.error("Error saving session:", error);
      alert("Failed to save your notes.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="editor-layout">
      <header className="editor-header">
        <div className="header-brand">
          <span className="brand-title">Vi-Notes Session</span>
          {lastSaved && (
            <span className="save-status">
              Saved at{" "}
              {lastSaved.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          )}
        </div>

        <div className="header-actions">
          <button
            onClick={handleSave}
            disabled={isSaving || !content.trim()}
            className="action-btn btn-primary"
          >
            {isSaving ? "Saving..." : "Save Draft"}
          </button>
          <button onClick={handleLogout} className="action-btn btn-ghost">
            End Session
          </button>
        </div>
      </header>

      <main className="editor-main">
        <textarea
          className="editor-textarea"
          placeholder="Start writing..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          autoFocus
          spellCheck="false"
        />
      </main>
    </div>
  );
};

export default Editor;
