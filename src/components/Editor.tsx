import { useRef, useState } from "react";
import type { Event } from "../types";

interface EditorProps {
  onEvent: (event: Event) => void;
}

export function Editor({ onEvent }: EditorProps) {
  const [text, setText] = useState("");
  const previousLengthRef = useRef(0);

  const handleChange = (value: string): void => {
    const previousLength = previousLengthRef.current;
    const nextLength = value.length;

    if (nextLength - previousLength > 20) {
      onEvent({
        type: "LARGE_INPUT",
        timestamp: Date.now()
      });
    }

    previousLengthRef.current = nextLength;
    setText(value);
  };

  return (
    <section className="panel">
      <h2>Writing Area</h2>
      <textarea
        aria-label="Writing input"
        className="editor"
        placeholder="Start writing here..."
        value={text}
        onChange={(event) => handleChange(event.target.value)}
      />
    </section>
  );
}
