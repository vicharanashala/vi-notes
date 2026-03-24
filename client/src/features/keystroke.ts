import { useEffect, useState } from "react";

interface Keystroke {
  key: string;
  time: number;
  interval: number;
}

export const useKeystroke = () => {
  const [keystrokes, setKeystrokes] = useState<Keystroke[]>([]);

  let lastTime = Date.now();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const currentTime = Date.now();
      const interval = currentTime - lastTime;

      lastTime = currentTime;

      const data: Keystroke = {
        key: e.key,
        time: currentTime,
        interval: interval,
      };

      setKeystrokes((prev) => [...prev, data]);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return keystrokes;
};