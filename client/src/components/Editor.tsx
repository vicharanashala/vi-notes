import { useEffect, useRef, useState } from "react";
import { useEventCapture } from "../hooks/useEventCapture";
import type { Note } from "../types/note";

interface EditorProps {
  note: Note;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
}

const Editor = ({ note, onTitleChange, onContentChange }: EditorProps) => {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused && editorRef.current) {
      editorRef.current.innerText = note.content;
    }
  }, [note.content, isFocused]);

  useEventCapture(editorRef, note.sessionId || "");


  return (
    <div>
      <div style={{ marginBottom: "16px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
        <input
          type="text"
          value={note.title}
          onChange={(event) => onTitleChange(event.target.value)}
          placeholder="Note title"
          style={{ flex: 1, padding: "12px", fontSize: "16px", borderRadius: "10px", border: "1px solid #ccc" }}
          disabled={!!note.savedAt}
        />
        <span style={{ alignSelf: "center", color: note.savedAt ? "#16a34a" : "#2563eb" }}>
          {note.savedAt ? "Saved" : "Live typing session active"}
        </span>
      </div>

      <div style={{ position: "relative" }}>
        <div
          ref={editorRef}
          contentEditable={!note.savedAt}
          suppressContentEditableWarning
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onInput={(event) => onContentChange((event.currentTarget as HTMLDivElement).innerText)}
          style={{
            width: "100%",
            minHeight: "340px",
            padding: "18px",
            border: "1px solid #ccc",
            borderRadius: "12px",
            outline: "none",
            fontSize: "16px",
            lineHeight: "1.7",
            background: note.savedAt ? "#f8fafc" : "#fff",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}
        />

        {!note.content && !isFocused && (
          <div
            style={{
              position: "absolute",
              top: "20px",
              left: "20px",
              pointerEvents: "none",
              color: "#999",
              userSelect: "none",
            }}
          >
            Start typing your note here...
          </div>
        )}
      </div>
    </div>
  );
};

export default Editor;