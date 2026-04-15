import React, { useState } from "react";

const Editor = () => {
  const [text, setText] = useState("");
  const [pasteEvents, setPasteEvents] = useState<
    { length: number; time: string }[]
  >([]);

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pastedText = e.clipboardData.getData("text");

    const newEvent = {
      length: pastedText.length,
      time: new Date().toLocaleTimeString(),
    };

    setPasteEvents((prev) => [...prev, newEvent]);

    alert("📋 Paste detected!");
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Vi-Notes Editor</h1>
      <p style={{ color: "gray", marginBottom: "10px" }}>
  Detecting pasted content for authenticity verification
</p>

      <textarea
        style={styles.textarea}
        placeholder="Start typing here..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        onPaste={handlePaste}
      />

      <div style={styles.logBox}>
        <h3>Paste Activity</h3>

        <p>Total Pastes: {pasteEvents.length}</p>

        {pasteEvents.length === 0 ? (
          <p>No paste detected</p>
        ) : (
          pasteEvents.map((event, index) => (
            <p key={index}>
              📋 {event.length} characters at {event.time}
            </p>
          ))
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    textAlign: "center" as const,
    padding: "20px",
    fontFamily: "Arial",
  },
  title: {
    color: "#333",
  },
  textarea: {
    width: "80%",
    height: "200px",
    padding: "10px",
    fontSize: "16px",
    borderRadius: "10px",
    border: "1px solid #ccc",
    outline: "none",
  },
  logBox: {
    marginTop: "20px",
    background: "#f5f5f5",
    padding: "10px",
    borderRadius: "10px",
  },
};

export default Editor;