import { useEffect, useState } from "react";
import "./App.css";

import Editor from "./components/Editor";
import ActionButtons from "./components/ActionButtons";
import StatsPanel from "./components/StatsPanel";
import PasteHistory from "./components/PasteHistory";

function App() {
  // Saved title
  const [title, setTitle] = useState(() => {
    return localStorage.getItem("noteTitle") || "";
  });

  // Saved content
  const [content, setContent] = useState(() => {
    return localStorage.getItem("noteContent") || "";
  });

  // Pasted text frequency
  const [pasteCount, setPasteCount] = useState(() => {
    const savedPasteCount = localStorage.getItem("pasteCount");
    return savedPasteCount ? JSON.parse(savedPasteCount) : 0;
  });

  // Pasted characters count
  const [pastedChars, setPastedChars] = useState(() => {
    const savedPastedChars = localStorage.getItem("pastedChars");
    return savedPastedChars ? JSON.parse(savedPastedChars) : 0;
  });

  // Paste history
  const [pasteHistory, setPasteHistory] = useState(() => {
    const savedPasteHistory = localStorage.getItem("pasteHistory");
    return savedPasteHistory ? JSON.parse(savedPasteHistory) : [];
  });

  // Save all the important data whenever something changes
  useEffect(() => {
    localStorage.setItem("noteTitle", title);
    localStorage.setItem("noteContent", content);
    localStorage.setItem("pasteCount", JSON.stringify(pasteCount));
    localStorage.setItem("pastedChars", JSON.stringify(pastedChars));
    localStorage.setItem("pasteHistory", JSON.stringify(pasteHistory));
  }, [title, content, pasteCount, pastedChars, pasteHistory]);

  // The actaul logic for pasted content
  const handlePaste = (event) => {
    const pastedText = event.clipboardData.getData("text");
    const pastedLength = pastedText.length;
    const pasteTime = new Date().toLocaleString();

    setPasteCount((previousCount) => previousCount + 1);
    setPastedChars((previousChars) => previousChars + pastedLength);

    setPasteHistory((previousHistory) => [
      {
        textLength: pastedLength,
        time: pasteTime,
      },
      ...previousHistory,
    ]);
  };

  // Clears the editor data
  const handleClear = () => {
    setTitle("");
    setContent("");
    setPasteCount(0);
    setPastedChars(0);
    setPasteHistory([]);

    // Remove app saved data from localStorage
    localStorage.removeItem("noteTitle");
    localStorage.removeItem("noteContent");
    localStorage.removeItem("pasteCount");
    localStorage.removeItem("pastedChars");
    localStorage.removeItem("pasteHistory");
  };

  // Copies editor content to clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      alert("Content copied to clipboard!");
    } catch {
      alert("Failed to copy text.");
    }
  };

  // Count words by splitting text using spaces
  const wordCount =
    content.trim() === "" ? 0 : content.trim().split(/\s+/).length;

  // Character count = total length of content
  const charCount = content.length;

  return (
    <div className="app-container">
      <div className="editor-card">
        <h1 className="main-heading">Vi-Notes</h1>
        <p className="sub-heading">
          A simple writing editor that can detect pasted content.
        </p>

        <Editor
          title={title}
          setTitle={setTitle}
          content={content}
          setContent={setContent}
          handlePaste={handlePaste}
        />

        <ActionButtons
          handleClear={handleClear}
          handleCopy={handleCopy}
        />

        <StatsPanel
          wordCount={wordCount}
          charCount={charCount}
          pasteCount={pasteCount}
          pastedChars={pastedChars}
        />

        <PasteHistory pasteHistory={pasteHistory} />
      </div>
    </div>
  );
}

export default App;