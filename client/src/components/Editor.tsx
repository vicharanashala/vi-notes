import React, { useState } from "react";
import { useEditor } from "../features/editorLogic";
import { useKeystroke } from "../features/keystroke";
import { lightTheme, darkTheme } from "../styles/theme";
import { apiClient } from "../api";

interface EditorProps {
  user?: any;
  onLogout?: () => void;
}

const Editor: React.FC<EditorProps> = ({ user, onLogout }) => {
  const {
  text,
  warnings,
  handleChange,
  handleKeyDown,
  handlePaste
} = useEditor();

  const keystrokes = useKeystroke();

  const [isDark, setIsDark] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const theme = isDark ? darkTheme : lightTheme;

  const handleSaveSession = async () => {
    setSaving(true);
    setSaveStatus("Saving...");

    try {
      const sessionData = {
        content: text,
        startTime: Date.now(),
        endTime: Date.now(),
        totalTime: 0,
        keystrokeCount: keystrokes.length,
        pasteCount: 0,
        avgTypingSpeed: 0,
        keystrokesData: keystrokes,
        pasteEventsData: []
      };

      const response = await apiClient.saveSession(sessionData);
      if (response.success) {
        setSaveStatus("✓ Saved successfully!");
        setTimeout(() => setSaveStatus(""), 2000);
      } else {
        setSaveStatus("✗ Failed to save");
      }
    } catch (error: any) {
      setSaveStatus("✗ Error saving session");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        padding: "20px",
        height: "100vh",
        backgroundColor: theme.background,
        color: theme.text,
        display: "flex",
        flexDirection: "column"
      }}
    >
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "15px"
      }}>
        <div>
          <h2 style={{ marginBottom: "5px" }}>Vi-Notes Editor</h2>
          {user && <p style={{ fontSize: "12px", color: "#888" }}>User: {user.username || user.user?.username || "Unknown"}</p>}
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={() => setIsDark(!isDark)}
            style={{
              padding: "8px 12px",
              cursor: "pointer",
              borderRadius: "6px",
              border: "none",
              backgroundColor: "#444",
              color: "#fff"
            }}
          >
            {isDark ? "☀️" : "🌙"} Mode
          </button>
          {onLogout && (
            <button
              onClick={onLogout}
              style={{
                padding: "8px 12px",
                cursor: "pointer",
                borderRadius: "6px",
                border: "none",
                backgroundColor: "#d9534f",
                color: "#fff"
              }}
            >
              Logout
            </button>
          )}
        </div>
      </div>

      <div style={{
        display: "flex",
        gap: "10px",
        marginBottom: "15px",
        flexWrap: "wrap"
      }}>
        <button
          onClick={handleSaveSession}
          disabled={saving}
          style={{
            padding: "10px 20px",
            cursor: saving ? "not-allowed" : "pointer",
            borderRadius: "6px",
            border: "none",
            backgroundColor: "#28a745",
            color: "#fff",
            fontWeight: "bold",
            opacity: saving ? 0.7 : 1
          }}
        >
          {saving ? "💾 Saving..." : "💾 Save Session"}
        </button>
        {saveStatus && (
          <div style={{
            padding: "10px 15px",
            borderRadius: "6px",
            backgroundColor: saveStatus.includes("✓") ? "#d4edda" : "#f8d7da",
            color: saveStatus.includes("✓") ? "#155724" : "#721c24",
            display: "flex",
            alignItems: "center",
            fontSize: "14px"
          }}>
            {saveStatus}
          </div>
        )}
      </div>

      <textarea
        value={text}
        onChange={(e) => handleChange(e)}
        onKeyDown={(e) => handleKeyDown(e)}
        onPaste={(e) => handlePaste(e)}
        placeholder="Start typing here..."
        style={{
          width: "100%",
          height: "70%",
          fontSize: "16px",
          padding: "15px",
          borderRadius: "10px",
          resize: "none",
          backgroundColor: theme.textareaBg,
          color: theme.text,
          border: `1px solid ${theme.border}`,
          outline: "none"
        }}
      />
      <h3 style={{ marginTop: "15px" }}>⚠️ Activity Warnings:</h3>

<div
  style={{
    background: theme.textareaBg,
    padding: "10px",
    borderRadius: "8px",
    marginTop: "10px",
    maxHeight: "120px",
    overflow: "auto",
    border: `1px solid ${theme.border}`
  }}
>
  {warnings.length === 0 ? (
    <p>No suspicious activity</p>
  ) : (
    warnings.slice(-6).map((w, i) => (
      <p key={i} style={{ color: "#ff4d4f", margin: "4px 0" }}>
        {w}
      </p>
    ))
  )}
</div>

      <h3 style={{ marginTop: "15px" }}>Keystroke Data (Last 10):</h3>

      <pre
        style={{
          background: theme.textareaBg,
          padding: "10px",
          borderRadius: "8px",
          marginTop: "10px",
          maxHeight: "150px",
          overflow: "auto",
          border: `1px solid ${theme.border}`
        }}
      >
        {JSON.stringify(keystrokes.slice(-10), null, 2)}
      </pre>
    </div>
  );
};

export default Editor;