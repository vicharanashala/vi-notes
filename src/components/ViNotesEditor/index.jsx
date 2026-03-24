import { useState, useRef, useEffect } from "react";

import "./styles.css";
import Header from "./Header.jsx";
import WritingEditor from "./WritingEditor.jsx";
import CaptureLog from "./CaptureLog.jsx";
import PasteAlert from "./PasteAlert.jsx";
import { useSessionCapture } from "./useSessionCapture.js";
import { calcHumanScore } from "./utils.js";

export default function ViNotesEditor() {
  const [text, setText] = useState("");
  const [latestPaste, setLatestPaste] = useState(null);
  const [showAlert, setShowAlert] = useState(false);
  const alertTimer = useRef(null);

  const { events, addKeystroke, addPaste } = useSessionCapture();

  function handlePaste(e) {
    addPaste(e);
    const pasted = e.clipboardData?.getData("text") ?? "";
    setLatestPaste({
      charCount: pasted.length,
      wordCount: pasted.trim() === "" ? 0 : pasted.trim().split(/\s+/).length,
      ts: Date.now(),
    });
    setShowAlert(true);
    clearTimeout(alertTimer.current);
    alertTimer.current = setTimeout(() => setShowAlert(false), 6000);
  }

  useEffect(() => () => clearTimeout(alertTimer.current), []);

  const pasteEvents = events.filter(e => e.type === "paste");
  const pastedChars = pasteEvents.reduce((sum, e) => sum + (e.charCount ?? 0), 0);
  const humanScore = calcHumanScore(text.length, pastedChars);

  return (
    <div className="vi-root">
      <Header />
      <div className="vi-body">
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {showAlert && latestPaste && (
            <div style={{ padding: "20px 48px 0" }}>
              <PasteAlert event={latestPaste} onClose={() => setShowAlert(false)} />
            </div>
          )}
          <WritingEditor
            text={text}
            onChange={setText}
            onKeystroke={addKeystroke}
            onPaste={handlePaste}
            pasteCount={pasteEvents.length}
          />
        </div>
        <CaptureLog events={events} humanScore={humanScore} />
      </div>
    </div>
  );
}