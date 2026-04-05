import type { EditorEvent } from "../types/event";

let buffer: EditorEvent[] = [];

export const addEventToBuffer = (event: EditorEvent) => {
  console.log("Captured Event:", event);
  buffer.push(event);
};

export const flushBuffer = async () => {
  if (buffer.length === 0) return;

  console.log("Flushing buffer:", buffer);

  const payload = [...buffer];
  buffer = [];

  try {
    await fetch("http://localhost:5000/events/batch", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ events: payload }),
    });
  } catch (err) {
    console.error("Failed to send events", err);
  }
};


setInterval(flushBuffer, 3000);