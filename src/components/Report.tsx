import type { AnalysisResult } from "../utils/analyzer";
import type { Event } from "../types";

interface ReportProps {
  events: Event[];
  result: AnalysisResult;
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString();
}

export function Report({ events, result }: ReportProps) {
  return (
    <section className="panel">
      <h2>Behavior Report</h2>
      <p>
        <strong>Tab switches:</strong> {result.tabSwitchCount}
      </p>
      <p className={result.isSuspicious ? "status suspicious" : "status normal"}>
        <strong>Status:</strong> {result.isSuspicious ? "Suspicious" : "Normal"}
      </p>

      <h3>Event Log</h3>
      <ul className="events">
        {events.length === 0 ? (
          <li>No events yet.</li>
        ) : (
          events.map((event, index) => (
            <li key={`${event.type}-${event.timestamp}-${index}`}>
              <strong>{event.type}</strong> at {formatTime(event.timestamp)}
              {event.duration !== undefined ? ` (away ${event.duration} ms)` : ""}
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
