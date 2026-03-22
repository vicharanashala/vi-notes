import React, { useState } from "react";

function App() {
  const [text, setText] = useState("");
  const [pasteDetected, setPasteDetected] = useState(false);
  const [events, setEvents] = useState<
    { timestamp: number; length: number }[]
  >([]);

  const handlePaste = async (
    e: React.ClipboardEvent<HTMLTextAreaElement>
  ) => {
    const pastedText = e.clipboardData.getData("text");

    const event = {
      timestamp: Date.now(),
      length: pastedText.length,
    };

    setPasteDetected(true);

    console.log("PASTE DETECTED");
    console.log(event);

    //Send to backend
    try {
      await fetch("http://localhost:5000/paste-event", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(event),
      });

      console.log("Sent to backend");
    } catch (error) {
      console.error("Error sending to backend:", error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setText(newText);

    if (newText.length === 0) {
      setPasteDetected(false);
    }
  };

  //Fetch events from backend
  const fetchEvents = async () => {
    try {
      const res = await fetch("http://localhost:5000/paste-events");
      const data = await res.json();

      setEvents(data);
      console.log("All Events:", data);
    } catch (error) {
      console.error("Error fetching events:", error);
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h2>Vi-Notes Editor</h2>

      <p>Type or paste text below</p>

      <textarea
        value={text}
        onChange={handleChange}
        onPaste={handlePaste}
        rows={20}
        cols={144}
        style={{
          padding: "10px",
          fontSize: "14px",
          border: "1px solid #ccc",
          borderRadius: "5px",
        }}
      />

      {/* UI Feedback */}
      {pasteDetected && (
        <p style={{ color: "red", marginTop: "10px" }}>
          Paste detected!
        </p>
      )}

      {/*BUTTON */}
      <button
        onClick={fetchEvents}
        style={{
          marginTop: "20px",
          padding: "10px",
          cursor: "pointer",
        }}
      >
        Get Paste Events
      </button>

      {/*DISPLAY EVENTS */}
      {events.length > 0 && (
        <div style={{ marginTop: "20px" }}>
          <h3>Paste Events:</h3>
          <ul>
            {events.map((event, index) => (
              <li key={index}>
                Time: {new Date(event.timestamp).toLocaleTimeString()} | Length:{" "}
                {event.length}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;