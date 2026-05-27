import React, { useState, useRef } from "react";


interface Metrics {
  wpm: number;
  lastInterval: number;
  chars: number;
}

export default function App() {
  const [text, setText] = useState<string>("");
  const [status, setStatus] = useState<string>("✅ System Active. Awaiting keystrokes...");
  const [statusColor, setStatusColor] = useState<string>("#4ade80");
  
  const [metrics, setMetrics] = useState<Metrics>({ wpm: 0, lastInterval: 0, chars: 0 });

  const lastKeyTime = useRef<number>(Date.now());
  const startTime = useRef<number | null>(null);

  // Strictly typing the Keyboard Event
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key.length > 1) return; 

    if (!startTime.current) startTime.current = Date.now();

    const currentTime = Date.now();
    const interval = currentTime - lastKeyTime.current;
    lastKeyTime.current = currentTime;

    const chars = text.length + 1;
    const elapsedMinutes = (currentTime - startTime.current) / 60000;
    const wpm = elapsedMinutes > 0 ? Math.round((chars / 5) / elapsedMinutes) : 0;

    setMetrics({ wpm, lastInterval: interval, chars });

    if (e.repeat) {
      setStatus(`🚨 MACRO DETECTED: Key held down automatically.`);
      setStatusColor("#ef4444");
    } else if (interval < 25 && interval > 0) {
      setStatus(`🚨 INHUMAN SPEED DETECTED: ${interval}ms latency.`);
      setStatusColor("#ef4444");
    } else {
      setStatus("✅ Natural typing pattern tracking...");
      setStatusColor("#4ade80");
    }
  };

  // Strictly typing the Clipboard Event
  const handlePaste = async (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pastedData = event.clipboardData.getData("text");
    setStatus("🔄 Analyzing payload...");
    setStatusColor("#fbbf24");
    
    try {
      const response = await fetch("http://localhost:3000/api/verify-typing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            eventType: "paste", 
            content: pastedData, 
            timestamp: new Date().toLocaleTimeString() 
        }),
      });

      const data = await response.json();
      
      if (!data.isHuman) {
        setStatus(`🚨 ANOMALY: ${data.reason} Score: ${data.confidenceScore}%`);
        setStatusColor("#ef4444");
      } else {
        setStatus(`⚠️ Notice: ${data.reason} Score: ${data.confidenceScore}%`);
        setStatusColor("#fbbf24");
      }
    } catch (error) {
      setStatus("🚨 Error: Ensure backend is running!");
      setStatusColor("#ef4444");
    }
  };

  // UI remains exactly the same as our awesome cyber-dashboard
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#09090b", color: "#f8fafc", display: "flex", justifyContent: "center", alignItems: "center", fontFamily: "monospace", margin: "-8px" }}>
      <div style={{ backgroundColor: "#18181b", padding: "40px", borderRadius: "12px", border: "1px solid #27272a", boxShadow: "0 20px 40px rgba(0,0,0,0.8)", width: "100%", maxWidth: "800px" }}>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <div>
            <h1 style={{ margin: "0", color: "#e2e8f0", letterSpacing: "2px", textTransform: "uppercase" }}>Vi-Notes</h1>
            <p style={{ color: "#a1a1aa", margin: "5px 0 0 0", fontSize: "14px" }}>Authenticity & Keystroke Monitor</p>
          </div>
          <div style={{ padding: "8px 16px", backgroundColor: `${statusColor}20`, color: statusColor, borderRadius: "20px", fontWeight: "bold", border: `1px solid ${statusColor}` }}>
            {status.includes("🚨") ? "DANGER" : status.includes("⚠️") ? "WARNING" : "SECURE"}
          </div>
        </div>
        
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "15px", marginBottom: "25px" }}>
          <div style={{ backgroundColor: "#27272a", padding: "15px", borderRadius: "8px", textAlign: "center" }}>
            <div style={{ color: "#a1a1aa", fontSize: "12px", textTransform: "uppercase" }}>Est. Speed</div>
            <div style={{ fontSize: "24px", color: "#38bdf8", fontWeight: "bold" }}>{metrics.wpm} <span style={{fontSize:"14px"}}>WPM</span></div>
          </div>
          <div style={{ backgroundColor: "#27272a", padding: "15px", borderRadius: "8px", textAlign: "center" }}>
            <div style={{ color: "#a1a1aa", fontSize: "12px", textTransform: "uppercase" }}>Keystroke Latency</div>
            <div style={{ fontSize: "24px", color: metrics.lastInterval < 15 ? "#ef4444" : "#a3e635", fontWeight: "bold" }}>{metrics.lastInterval} <span style={{fontSize:"14px"}}>ms</span></div>
          </div>
          <div style={{ backgroundColor: "#27272a", padding: "15px", borderRadius: "8px", textAlign: "center" }}>
            <div style={{ color: "#a1a1aa", fontSize: "12px", textTransform: "uppercase" }}>Characters</div>
            <div style={{ fontSize: "24px", color: "#e879f9", fontWeight: "bold" }}>{metrics.chars}</div>
          </div>
        </div>

        <div style={{ backgroundColor: "#000", padding: "16px", borderRadius: "8px", borderLeft: `5px solid ${statusColor}`, marginBottom: "20px", fontSize: "15px", color: statusColor, transition: "all 0.3s ease" }}>
          {status}
        </div>
        
        <textarea
          rows={12}
          placeholder="Start typing your document... (Watch the metrics update live!)"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          style={{ width: "100%", padding: "20px", fontSize: "16px", backgroundColor: "#09090b", color: "#e2e8f0", border: "1px solid #3f3f46", borderRadius: "8px", resize: "vertical", outline: "none", boxSizing: "border-box", fontFamily: "sans-serif" }}
        />
      </div>
    </div>
  );
}