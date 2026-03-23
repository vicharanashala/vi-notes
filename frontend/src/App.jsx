import { useState } from "react";
import Login from "./Login";
import Register from "./Register";
import "./styles.css";

function App() {
  const [page, setPage] = useState("login");
  const [text, setText] = useState("");
  const [keystrokes, setKeystrokes] = useState([]);
  const [report, setReport] = useState(null);

  const handleKeyDown = () => {
    setKeystrokes(prev => [...prev, Date.now()]);
  };

  const analyze = async () => {
    const res = await fetch("http://localhost:5000/save", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text, keystrokes }),
    });

    const data = await res.json();
    setReport(data);
  };

  if (page === "login") return <Login setPage={setPage} />;
  if (page === "register") return <Register setPage={setPage} />;

  return (
    <div className="container">
      <h1>Vi-Notes ✨</h1>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Start typing..."
      />

      <button onClick={analyze}>Analyze</button>

      {report && (
        <div className="card">
          <h3>Report</h3>

          <p>
            Status: {report.suspicious ? "⚠️ Suspicious" : "✅ Human"}
          </p>

          <p>Confidence: {report.confidence}%</p>

          <ul>
            {report.reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;