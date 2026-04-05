import { useRef, useState } from "react";
import { useEventCapture } from "../hooks/useEventCapture";

const Editor = () => {
  const editorRef = useRef<HTMLDivElement | null>(null);

  const [sessionId] = useState(() => "session_" + Date.now());

  // ✅ placeholder control
  const [isFocused, setIsFocused] = useState(false);

  useEventCapture(editorRef, sessionId);

  return (
    <div
      ref={editorRef}
      contentEditable
      suppressContentEditableWarning
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      style={{
        width: "100%",
        minHeight: "300px",
        padding: "16px",
        border: "1px solid #ccc",
        borderRadius: "8px",
        outline: "none",
        fontSize: "16px",
        lineHeight: "1.5",
        position: "relative",
      }}
    >
      {!isFocused && (
        <span style={{ color: "#999" }}>Start typing...</span>
      )}
    </div>
  );
};

export default Editor;