import React, { useState } from "react";

function App() {
  const [text, setText] = useState("");
  const [lastKeyTime, setLastKeyTime] = useState(Date.now());
  const [interval, setIntervalTime] = useState(0);

  const handleChange = (e) => {
    const now = Date.now();
    const diff = now - lastKeyTime;
    setIntervalTime(diff);
    setLastKeyTime(now);
    setText(e.target.value);
  };
  return (
    <div style={{ margin: 0, padding: 0 }}>
      <h2 style={{ margin: "10px" }}>Vi Notes</h2>
      <textarea
        placeholder="Write Anything on VI NOTES"
        value={text}
        onChange={handleChange}
        onPaste={() => {
          alert("Paste detected");
        }}
        style={{
          width: "100%",
          height: "80vh",
          padding: "10px",
          fontSize: "16px"
        }}
      />
      <div style={{ padding: "10px" }}>
        <p>Characters: {text.length}</p>
        <p>Words: {text.trim() === "" ? 0 : text.trim().split(/\s+/).length}</p>
        <p>Last Key Interval: {interval} ms</p>
      </div>
    </div>
  );
}

export default App;