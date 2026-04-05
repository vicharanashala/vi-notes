import { useRef, useState, useEffect } from "react";
import { useEventCapture } from "../hooks/useEventCapture";

interface SessionData {
  sessionId: string;
  baseline: any;
}

const Editor = () => {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Start session on component mount
  useEffect(() => {
    const startSession = async () => {
      try {
        const response = await fetch("http://localhost:5000/session/start", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userId: "demo-user" }),
        });

        if (!response.ok) {
          throw new Error(`Session start failed: ${response.status}`);
        }

        const data = await response.json();
        setSessionId(data.sessionId);
        setSessionData(data);
        console.log("Session started:", data);
      } catch (err) {
        console.error("Failed to start session:", err);
        setError("Failed to start session");
      } finally {
        setIsLoading(false);
      }
    };

    startSession();
  }, []);

  // End session on component unmount
  useEffect(() => {
    return () => {
      if (sessionId) {
        fetch("http://localhost:5000/session/end", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ sessionId }),
        }).catch(err => console.error("Failed to end session:", err));
      }
    };
  }, [sessionId]);

  const [isFocused, setIsFocused] = useState(false);

  useEventCapture(editorRef, sessionId || "pending");

  if (isLoading) {
    return (
      <div style={{
        width: "100%",
        minHeight: "300px",
        padding: "16px",
        border: "1px solid #ccc",
        borderRadius: "8px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#666"
      }}>
        Starting session...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        width: "100%",
        minHeight: "300px",
        padding: "16px",
        border: "1px solid #ccc",
        borderRadius: "8px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#d32f2f"
      }}>
        Error: {error}
      </div>
    );
  }

  return (
    <div>
      <div style={{
        marginBottom: "16px",
        padding: "8px",
        backgroundColor: "#f5f5f5",
        borderRadius: "4px",
        fontSize: "14px",
        color: "#666"
      }}>
        Session: {sessionId} | Baseline Status: {sessionData?.baseline?.status || "Loading..."}
      </div>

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
          <span style={{ color: "#999" }}>Start typing to begin behavioral analysis...</span>
        )}
      </div>
    </div>
  );
};

export default Editor;