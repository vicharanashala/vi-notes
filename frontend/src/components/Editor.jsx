import { useRef, useState } from "react";
import { usePasteDetector } from "../hooks/usePasteDetector";
import "../styles/Editor.css";

function Editor() {
  const [content, setContent] = useState("");
  const [pasteCount, setPasteCount] = useState(0);
  const [lastPasteInfo, setLastPasteInfo] = useState(null);
  const editorRef = useRef(null);

  const { handlePaste } = usePasteDetector((metadata) => {
    setPasteCount((prev) => prev + 1);
    setLastPasteInfo({
      characterCount: metadata.characterCount,
      timestamp: new Date(metadata.timestamp).toLocaleTimeString(),
    });
  });

  const handleInput = () => {
    const plainText = editorRef.current?.innerText || "";
    setContent(plainText.replace(/\u200B/g, "").replace(/\r\n/g, "\n"));
  };

  return (
    <div className="editor-container">
      <div className="editor-header">
        <h2>Text Editor</h2>
        <div className="editor-stats">
          <span className="word-count">
            Words: {content.split(/\s+/).filter((w) => w).length}
          </span>
          <span className="char-count">Characters: {content.length}</span>
          <span className="paste-count">Pastes: {pasteCount}</span>
        </div>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        data-placeholder="Type here. Pasted text will be highlighted."
        onInput={handleInput}
        onPaste={handlePaste}
        className="editor-surface"
      />

      {lastPasteInfo && (
        <div className="paste-notification">
          Paste detected: {lastPasteInfo.characterCount} characters at{" "}
          {lastPasteInfo.timestamp}
        </div>
      )}
    </div>
  );
}

export default Editor;
