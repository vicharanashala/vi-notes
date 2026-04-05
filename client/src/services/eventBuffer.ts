import type { EditorEvent } from "../types/event";

let buffer: EditorEvent[] = [];
let currentSessionId: string | null = null;

export const setSessionId = (sessionId: string) => {
  currentSessionId = sessionId;
};

export const addEventToBuffer = (event: EditorEvent) => {
  console.log("Captured Event:", event);
  buffer.push(event);
};

export const flushBuffer = async () => {
  if (buffer.length === 0 || !currentSessionId) return;

  console.log("Flushing buffer:", buffer.length, "events for session:", currentSessionId);

  const payload = [...buffer];
  buffer = [];

  try {
    const response = await fetch("http://localhost:5000/events/batch", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ events: payload }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    console.log("Analysis result:", result);
  } catch (err) {
    console.error("Failed to send events", err);
    // Re-add events to buffer for retry
    buffer.unshift(...payload);
  }
};

setInterval(flushBuffer, 3000);