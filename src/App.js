import React, { useState } from "react";

function App() {
  const [text, setText] = useState("");

  return (
    <div style={{ margin: 0, padding: 0 }}>
      <h2 style={{ margin: "10px" }}>Vi-Notes</h2>

      <textarea
        placeholder="Start typing..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        style={{
          width: "100%",
          height: "90vh",
          padding: "10px",
          fontSize: "16px",
          boxSizing: "border-box",
        }}
      />
    </div>
  );
}

export default App;