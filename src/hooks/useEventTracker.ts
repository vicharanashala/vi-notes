import { useEffect, useRef, useState } from "react";
import type { Event } from "../types";

interface UseEventTrackerResult {
  events: Event[];
  addEvent: (event: Event) => void;
}

export function useEventTracker(): UseEventTrackerResult {
  const [events, setEvents] = useState<Event[]>([]);
  const hiddenTimestampRef = useRef<number | null>(null);

  const addEvent = (event: Event): void => {
    setEvents((previous) => [...previous, event]);
  };

  useEffect(() => {
    const handleVisibilityChange = (): void => {
      if (document.visibilityState === "hidden") {
        hiddenTimestampRef.current = Date.now();
        return;
      }

      if (document.visibilityState === "visible" && hiddenTimestampRef.current !== null) {
        const visibleTimestamp = Date.now();
        const duration = visibleTimestamp - hiddenTimestampRef.current;

        addEvent({
          type: "TAB_SWITCH",
          timestamp: visibleTimestamp,
          duration
        });

        hiddenTimestampRef.current = null;
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return {
    events,
    addEvent
  };
}
