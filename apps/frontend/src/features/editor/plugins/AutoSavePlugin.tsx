import { useEffect, useEffectEvent, useRef } from "react";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { $getRoot } from "lexical";
import { ENV } from "@/env";
import { toast } from "react-toastify";

const DEBOUNCE_MS = 1000;

interface Props {
  noteId: string;
  title: string;
  initialContent: string;
  setSaving: (saving: boolean) => void;
  setUnsavedChanges: (val: boolean) => void;
}

export function AutoSavePlugin({ noteId, title, initialContent, setSaving, setUnsavedChanges }: Props) {
  const [editor] = useLexicalComposerContext();

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const lastSavedRef = useRef({ title, content: initialContent });

  const saveNote = useEffectEvent(async (jsonString: string, wordCount: number) => {
    try {
      setSaving(true);
      controllerRef.current?.abort();
      controllerRef.current = new AbortController();

      const res = await fetch(`${ENV.VITE_BACKEND_URL}/api/notes/${noteId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        signal: controllerRef.current.signal,
        body: JSON.stringify({ title, content: jsonString, wordCount }),
      });

      if (!res.ok) throw new Error("Failed to save");

      lastSavedRef.current = { title, content: jsonString };
      setUnsavedChanges(false);
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to auto-save.");
    } finally {
      setSaving(false);
    }
  });

  const scheduleSave = useEffectEvent((flush = false) => {
    const editorState = editor.getEditorState();
    const json = editorState.toJSON();
    const jsonString = JSON.stringify(json);

    const hasChanges =
      jsonString !== lastSavedRef.current.content || title !== lastSavedRef.current.title;

    if (!hasChanges) return;

    setUnsavedChanges(true);

    let wordCount = 0;
    editorState.read(() => {
      wordCount = $getRoot().getTextContent().trim().split(/\s+/).filter(Boolean).length;
    });

    if (timerRef.current) clearTimeout(timerRef.current);

    if (flush) {
      void saveNote(jsonString, wordCount);
      return;
    }

    timerRef.current = setTimeout(() => saveNote(jsonString, wordCount), DEBOUNCE_MS);
  });

  useEffect(() => {
    const unregister = editor.registerUpdateListener(() => scheduleSave());

    return () => {
      unregister();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        scheduleSave(true);
      }
      controllerRef.current?.abort();
    };
  }, [editor]);

  useEffect(() => {
    scheduleSave();
  }, [title]);

  return null;
}
