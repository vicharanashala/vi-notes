import { useEffect, useEffectEvent, useRef } from "react";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { apiFetch } from "@/lib/apiFetch";

const DEBOUNCE_MS = 3_000;
const PING_INTERVAL_MS = 30_000;

const IGNORED_KEYS = new Set([
  "ShiftLeft",
  "ShiftRight",
  "ControlLeft",
  "ControlRight",
  "AltLeft",
  "AltRight",
  "MetaLeft",
  "MetaRight",
  "CapsLock",
]);

interface KeystrokeTiming {
  keyDownAtMs: number;
  keyUpAtMs: number;
  holdDurationMs: number;
  interKeyDelayMs: number | null;
}

interface Props {
  noteId: string;
}

export function WritingSessionPlugin({ noteId }: Props) {
  const [editor] = useLexicalComposerContext();

  const sessionIdRef = useRef<string | null>(null);
  const persistedRef = useRef(false);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const activeKeysRef = useRef<Map<string, { downAtMs: number; interKeyDelayMs: number | null }>>(
    new Map(),
  );
  const lastKeyDownAtMsRef = useRef<number | null>(null);
  const keystrokeTimingsRef = useRef<KeystrokeTiming[]>([]);
  const totalKeyPressesRef = useRef(0);
  const totalKeyReleasesRef = useRef(0);

  const pasteEventsRef = useRef<{ atMs: number; pastedLength: number }[]>([]);
  const totalPastesRef = useRef(0);
  const totalPastedCharsRef = useRef(0);

  function buildPayload(status: "active" | "ended") {
    return {
      status,

      keystrokeTimings: keystrokeTimingsRef.current,
      pasteEvents: pasteEventsRef.current,
      totalKeyPresses: totalKeyPressesRef.current,
      totalKeyReleases: totalKeyReleasesRef.current,
      totalPastedCharacters: totalPastedCharsRef.current,
      totalPastes: totalPastesRef.current,
    };
  }

  async function patch(payload: object, keepalive = false) {
    if (!sessionIdRef.current) return;
    await apiFetch(`/api/notes/${noteId}/writing-sessions/${sessionIdRef.current}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      ...(keepalive ? { keepalive: true } : {}),
    });
  }

  async function pingSession() {
    if (persistedRef.current || !sessionIdRef.current) return;
    try {
      await apiFetch(`/api/notes/${noteId}/writing-sessions/${sessionIdRef.current}/ping`, {
        method: "POST",
      });
    } catch (err) {
      console.error("Failed to ping writing session", err);
    }
  }

  function startPing() {
    if (pingTimerRef.current) return;
    pingTimerRef.current = setInterval(() => void pingSession(), PING_INTERVAL_MS);
  }

  function stopPing() {
    if (pingTimerRef.current) {
      clearInterval(pingTimerRef.current);
      pingTimerRef.current = null;
    }
  }

  async function syncSession() {
    if (persistedRef.current || !sessionIdRef.current) return;
    try {
      await patch(buildPayload("active"));
    } catch (err) {
      console.error("Failed to sync writing session", err);
    }
  }

  function scheduleSyncSession() {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => void syncSession(), DEBOUNCE_MS);
  }

  const endSession = useEffectEvent(async (keepalive = false) => {
    if (persistedRef.current || !sessionIdRef.current) return;
    persistedRef.current = true;

    stopPing();

    const now = Date.now();
    for (const [code, key] of activeKeysRef.current) {
      keystrokeTimingsRef.current.push({
        keyDownAtMs: key.downAtMs,
        keyUpAtMs: now,
        holdDurationMs: Math.max(0, now - key.downAtMs),
        interKeyDelayMs: key.interKeyDelayMs,
      });
      totalKeyReleasesRef.current += 1;
      activeKeysRef.current.delete(code);
    }

    try {
      await patch(buildPayload("ended"), keepalive);
    } catch (err) {
      console.error("Failed to end writing session", err);
    }
  });

  const handleKeyDown = useEffectEvent((e: KeyboardEvent) => {
    if (e.repeat || IGNORED_KEYS.has(e.code)) return;

    const now = Date.now();
    const interKeyDelayMs =
      lastKeyDownAtMsRef.current === null ? null : now - lastKeyDownAtMsRef.current;

    lastKeyDownAtMsRef.current = now;
    activeKeysRef.current.set(e.code, { downAtMs: now, interKeyDelayMs });
    totalKeyPressesRef.current += 1;
    scheduleSyncSession();
  });

  const handleKeyUp = useEffectEvent((e: KeyboardEvent) => {
    const key = activeKeysRef.current.get(e.code);
    if (!key) return;

    const now = Date.now();
    activeKeysRef.current.delete(e.code);
    keystrokeTimingsRef.current.push({
      keyDownAtMs: key.downAtMs,
      keyUpAtMs: now,
      holdDurationMs: Math.max(0, now - key.downAtMs),
      interKeyDelayMs: key.interKeyDelayMs,
    });
    totalKeyReleasesRef.current += 1;
  });

  const handlePaste = useEffectEvent((e: ClipboardEvent) => {
    const text = e.clipboardData?.getData("text/plain") ?? "";
    if (!text) return;

    pasteEventsRef.current.push({ atMs: Date.now(), pastedLength: text.length });
    totalPastesRef.current += 1;
    totalPastedCharsRef.current += text.length;
    scheduleSyncSession();
  });

  const createSession = useEffectEvent(async () => {
    persistedRef.current = false;

    try {
      const { session } = await apiFetch<{ session: { id: string } }>(
        `/api/notes/${noteId}/writing-sessions`,
        { method: "POST" },
      );
      sessionIdRef.current = session.id;
      startPing();
    } catch (err) {
      console.error("Failed to create writing session", err);
    }
  });

  useEffect(() => {
    void createSession();

    const unregister = editor.registerRootListener((root, prevRoot) => {
      prevRoot?.removeEventListener("keydown", handleKeyDown);
      prevRoot?.removeEventListener("keyup", handleKeyUp);
      prevRoot?.removeEventListener("paste", handlePaste);
      root?.addEventListener("keydown", handleKeyDown);
      root?.addEventListener("keyup", handleKeyUp);
      root?.addEventListener("paste", handlePaste);
    });

    const onPageExit = () => void endSession(true);
    window.addEventListener("pagehide", onPageExit);
    window.addEventListener("beforeunload", onPageExit);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      stopPing();
      unregister();
      window.removeEventListener("pagehide", onPageExit);
      window.removeEventListener("beforeunload", onPageExit);
      void endSession();
    };
  }, [editor, noteId]);

  return null;
}
