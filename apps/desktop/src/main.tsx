import React from "react";
import { createRoot } from "react-dom/client";
import type { AuthenticityReport, CharacterClass, WritingEvent } from "@vi-notes/shared";
import "./styles.css";

const configuredApiBase = import.meta.env.VITE_API_BASE_URL as string | undefined;
let discoveredApiBasePromise: Promise<string> | null = null;

type SessionState = "idle" | "starting" | "active" | "finalizing" | "complete";

function toUserFacingError(error: unknown): Error {
  const message = error instanceof Error ? error.message : String(error);
  const isNetworkFailure =
    /failed to fetch/i.test(message) || /networkerror/i.test(message) || /load failed/i.test(message);

  if (isNetworkFailure) {
    return new Error(
      "Backend is unreachable. Start the server and verify MongoDB Atlas access (IP whitelist, credentials, cluster running)."
    );
  }

  return error instanceof Error ? error : new Error(message);
}

function classifyCharClass(key: string): CharacterClass {
  if (/^[a-z]$/i.test(key)) {
    return "letter";
  }
  if (/^[0-9]$/.test(key)) {
    return "digit";
  }
  if (/^\s$/.test(key)) {
    return "whitespace";
  }
  if (/^[.,!?;:'"()\[\]{}-]$/.test(key)) {
    return "punctuation";
  }
  return "other";
}

async function postJSON<T>(path: string, body: unknown): Promise<T> {
  try {
    const apiBase = await resolveApiBase();
    const response = await fetch(toUrl(apiBase, path), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      throw new Error(payload.error || `Request failed with status ${response.status}`);
    }

    return response.json() as Promise<T>;
  } catch (error) {
    discoveredApiBasePromise = null;
    throw toUserFacingError(error);
  }
}

async function getJSON<T>(path: string): Promise<T> {
  try {
    const apiBase = await resolveApiBase();
    const response = await fetch(toUrl(apiBase, path));
    if (!response.ok) {
      throw new Error(`Failed to fetch ${path}`);
    }
    return response.json() as Promise<T>;
  } catch (error) {
    discoveredApiBasePromise = null;
    throw toUserFacingError(error);
  }
}

async function ensureApiReachable(): Promise<void> {
  await getJSON<{ ok: boolean }>("/health");
}

async function resolveApiBase(): Promise<string> {
  if (discoveredApiBasePromise) {
    return discoveredApiBasePromise;
  }

  discoveredApiBasePromise = (async () => {
    if (configuredApiBase) {
      const normalizedConfiguredBase = normalizeBase(configuredApiBase);
      try {
        const configuredHealth = await fetch(toUrl(normalizedConfiguredBase, "/health"));
        if (configuredHealth.ok) {
          return normalizedConfiguredBase;
        }
      } catch {
        // Fallback to automatic port discovery.
      }
    }

    // Prefer same-origin first (works with Vite proxy and remote dev environments).
    try {
      const sameOriginHealth = await fetch("/health");
      if (sameOriginHealth.ok) {
        return "";
      }
    } catch {
      // Continue to host/port probing.
    }

    const host = window.location.hostname || "localhost";
    const candidatePorts = Array.from({ length: 11 }, (_value, index) => 4000 + index);

    for (const port of candidatePorts) {
      const candidate = normalizeBase(`http://${host}:${port}`);
      try {
        const response = await fetch(toUrl(candidate, "/health"));
        if (response.ok) {
          return candidate;
        }
      } catch {
        // Try the next candidate port.
      }
    }

    return normalizeBase("http://localhost:4000");
  })();

  return discoveredApiBasePromise;
}

function normalizeBase(base: string): string {
  const trimmed = base.trim();
  if (!trimmed || trimmed === "/") {
    return "";
  }

  return trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed;
}

function toUrl(base: string, path: string): string {
  if (!base) {
    return path;
  }

  return `${base}${path}`;
}

function App(): JSX.Element {
  const [text, setText] = React.useState("");
  const [title, setTitle] = React.useState("My Verification Draft");
  const [state, setState] = React.useState<SessionState>("idle");
  const [sessionId, setSessionId] = React.useState<string | null>(null);
  const [report, setReport] = React.useState<AuthenticityReport | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [stats, setStats] = React.useState({ totalEvents: 0, pastedChars: 0, deletes: 0 });

  const eventBuffer = React.useRef<WritingEvent[]>([]);
  const lastKeyTs = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (state !== "active" || !sessionId) {
      return;
    }

    const timer = window.setInterval(async () => {
      if (eventBuffer.current.length === 0) {
        return;
      }

      const payload = [...eventBuffer.current];
      eventBuffer.current = [];

      try {
        await postJSON(`/api/sessions/${sessionId}/events`, { events: payload });
      } catch (flushError) {
        eventBuffer.current.unshift(...payload);
        setError((flushError as Error).message);
      }
    }, 1800);

    return () => window.clearInterval(timer);
  }, [sessionId, state]);

  function queueEvent(event: WritingEvent): void {
    eventBuffer.current.push(event);
    setStats((prev) => ({
      totalEvents: prev.totalEvents + 1,
      pastedChars: prev.pastedChars + (event.pastedChars || 0),
      deletes: prev.deletes + (event.eventType === "delete" ? 1 : 0)
    }));
  }

  async function startSession(): Promise<void> {
    try {
      setState("starting");
      setError(null);
      setReport(null);
      setStats({ totalEvents: 0, pastedChars: 0, deletes: 0 });
      eventBuffer.current = [];
      lastKeyTs.current = null;

      await ensureApiReachable();

      const payload = await postJSON<{ sessionId: string }>("/api/sessions", { title });
      setSessionId(payload.sessionId);
      setState("active");
      queueEvent({ timestamp: Date.now(), eventType: "focus" });
    } catch (startError) {
      setState("idle");
      setSessionId(null);
      setError((startError as Error).message || "Failed to start session");
    }
  }

  async function finalizeSession(): Promise<void> {
    if (!sessionId) {
      return;
    }

    try {
      setState("finalizing");
      setError(null);

      if (eventBuffer.current.length > 0) {
        const payload = [...eventBuffer.current];
        eventBuffer.current = [];
        await postJSON(`/api/sessions/${sessionId}/events`, { events: payload });
      }

      const finalizeResponse = await postJSON<{ reportId: string }>(`/api/sessions/${sessionId}/finalize`, { text });
      const nextReport = await getJSON<AuthenticityReport>(`/api/reports/${finalizeResponse.reportId}`);
      setReport(nextReport);
      setState("complete");
    } catch (finalizeError) {
      setState("active");
      setError((finalizeError as Error).message || "Failed to finalize session");
    }
  }

  return (
    <div className="page-shell">
      <header className="hero">
        <h1>Vi-Notes Authenticity Workbench</h1>
        <p>
          Privacy-first authorship validation using writing-behavior telemetry and linguistic statistics. Keyboard
          metadata only, never raw key capture.
        </p>
      </header>

      <section className="controls">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Session title"
          disabled={state === "active" || state === "starting" || state === "finalizing"}
        />
        <button
          onClick={() => void startSession()}
          disabled={state === "active" || state === "starting" || state === "finalizing"}
        >
          {state === "starting" ? "Starting..." : "Start Session"}
        </button>
        <button onClick={() => void finalizeSession()} disabled={state !== "active" || text.trim().length < 20}>
          Finalize & Analyze
        </button>
      </section>

      <section className="editor-and-sidecar">
        <textarea
          value={text}
          onChange={(event) => {
            const currentLength = event.target.value.length;
            const previousLength = text.length;
            const delta = currentLength - previousLength;
            setText(event.target.value);

            if (state !== "active") {
              return;
            }

            if (delta > 0) {
              queueEvent({ timestamp: Date.now(), eventType: "keydown", deltaChars: delta, charClass: "other" });
            }

            if (delta < 0) {
              queueEvent({ timestamp: Date.now(), eventType: "delete", deltaChars: Math.abs(delta) });
            }
          }}
          onKeyDown={(event) => {
            if (state !== "active") {
              return;
            }

            const now = Date.now();
            if (lastKeyTs.current && now - lastKeyTs.current > 1200) {
              queueEvent({ timestamp: now, eventType: "cursor-move" });
            }
            lastKeyTs.current = now;

            if (event.key === "Backspace" || event.key === "Delete") {
              queueEvent({ timestamp: now, eventType: "delete", deltaChars: 1 });
            } else if (event.key.length === 1 || event.key === "Enter" || event.key === "Tab" || event.key === " ") {
              queueEvent({
                timestamp: now,
                eventType: "keydown",
                charClass: classifyCharClass(event.key),
                deltaChars: 1
              });
            }
          }}
          onPaste={(event) => {
            if (state !== "active") {
              return;
            }
            const pastedChars = event.clipboardData.getData("text").length;
            queueEvent({ timestamp: Date.now(), eventType: "paste", pastedChars });
          }}
          placeholder="Start a session and write your draft here."
        />

        <aside className="sidecar">
          <h3>Session Telemetry</h3>
          <p>Status: {state}</p>
          <p>Session ID: {sessionId || "-"}</p>
          <p>Total metadata events: {stats.totalEvents}</p>
          <p>Delete events: {stats.deletes}</p>
          <p>Pasted chars: {stats.pastedChars}</p>
          <p>Runtime: {window.viNotes?.platform || "unknown"}</p>
          {error && <p className="error">{error}</p>}
        </aside>
      </section>

      {report && (
        <section className="report">
          <h2>Authenticity Report</h2>
          <div className="scoreline">
            <div>
              <span>Confidence</span>
              <strong>{report.confidenceScore}%</strong>
            </div>
            <div>
              <span>Classification</span>
              <strong>{report.classification}</strong>
            </div>
          </div>

          <div className="breakdown-grid">
            <article>
              <h4>Behavioral</h4>
              <p>{report.breakdown.behavioralScore}</p>
            </article>
            <article>
              <h4>Textual</h4>
              <p>{report.breakdown.textualScore}</p>
            </article>
            <article>
              <h4>Cross Verification</h4>
              <p>{report.breakdown.crossVerificationScore}</p>
            </article>
          </div>

          <h3>Indicators</h3>
          <ul>
            {report.indicators.map((indicator) => (
              <li key={indicator}>{indicator}</li>
            ))}
          </ul>

          <h3>Suspicious Segments</h3>
          {report.suspiciousSegments.length === 0 && <p>No suspicious segments flagged.</p>}
          {report.suspiciousSegments.map((segment, index) => (
            <article key={`${segment.reason}-${index}`} className="segment-card">
              <h4>{segment.reason}</h4>
              <p>{segment.excerpt}</p>
              <small>Confidence impact: -{segment.confidenceImpact}</small>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
