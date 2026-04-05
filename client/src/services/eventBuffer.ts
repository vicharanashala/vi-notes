import type { EditorEvent } from "../types/event";

let buffer: EditorEvent[] = [];
let currentSessionId: string | null = null;

export const setSessionId = (sessionId: string) => {
  currentSessionId = sessionId;
};

export const addEventToBuffer = (event: EditorEvent) => {
  if (!currentSessionId) return;
  buffer.push(event);
};

export const flushBuffer = async () => {
  if (buffer.length === 0 || !currentSessionId) return;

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

    await response.json();
  } catch (err) {
    buffer.unshift(...payload);
  }
};

setInterval(flushBuffer, 3000);