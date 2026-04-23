import { LexicalComposer, type InitialConfigType } from "@lexical/react/LexicalComposer";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import { ListNode, ListItemNode } from "@lexical/list";
import { Toolbar } from "./Toolbar";
import type { EditorThemeClasses } from "lexical";
import type { Note } from "@/types/notes";
import { ContentLoaderPlugin } from "./plugins/ContentLoaderPlugin";
import { Titlebar } from "./Titlebar";
import { useEffect, useRef, useState } from "react";
import { AutoSavePlugin } from "./plugins/AutoSavePlugin";
import { cn } from "@/utils/cn";
import { WritingSessionPlugin } from "./plugins/WritingSessionPlugin";

const themeClassName = {
  heading: {
    h1: "text-3xl font-bold mt-6 mb-3",
    h2: "text-2xl font-bold mt-5 mb-2",
    h3: "text-xl font-bold mt-4 mb-1.5",
  },
  text: {
    bold: "font-bold",
    italic: "italic",
    underline: "underline",
    strikethrough: "line-through",
    underlineStrikethrough: "[text-decoration-line:underline_line-through]",
  },
  list: {
    ul: "list-disc list-outside ml-6 my-2",
    ol: "list-decimal list-outside ml-6 my-2",
    listitem: "my-1",
    nested: {
      listitem: "list-none",
    },
  },
  quote: "border-l-4 border-secondary pl-4 italic text-text-muted my-4",
  paragraph: "mb-3 leading-relaxed",
} satisfies EditorThemeClasses;

interface ViEditorProps {
  note: Note;
}

export default function Editor({ note }: ViEditorProps) {
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newTitle, setNewTitle] = useState(note.title);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [antiDistraction, setAntiDistraction] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const toggleFullscreen = async (value?: boolean) => {
    try {
      if (value === true || (!document.fullscreenElement && value !== false)) {
        await containerRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error("Fullscreen error:", err);
    }
  };

  useEffect(() => {
    const handleChange = () => {
      const isNowFullscreen = !!document.fullscreenElement;
      setIsFullscreen(isNowFullscreen);
      if (!isNowFullscreen) setAntiDistraction(false);
    };

    document.addEventListener("fullscreenchange", handleChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleChange);
    };
  }, []);

  const initialConfig: InitialConfigType = {
    namespace: "ViNotes",
    theme: themeClassName,
    nodes: [HeadingNode, QuoteNode, ListNode, ListItemNode],
    onError: (err) => console.error("Lexical error:", err),
    editable: false,
  };

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <Titlebar
        title={newTitle}
        setTitle={setNewTitle}
        saving={saving}
        unsavedChanges={unsavedChanges}
      />
      <div
        ref={containerRef}
        className={cn(
          "flex flex-col",
          isFullscreen && "bg-background h-full w-full overflow-y-auto",
        )}
      >
        <div className="flex flex-col border rounded-xl">
          <Toolbar
            isFullscreen={isFullscreen}
            onToggleFullscreen={toggleFullscreen}
            antiDistraction={antiDistraction}
            setAntiDistraction={setAntiDistraction}
          />

          <div className="flex-1 relative">
            <RichTextPlugin
              contentEditable={
                <ContentEditable
                  className="px-6 py-4 focus:outline-none font-serif"
                  aria-label="Write your document here"
                />
              }
              placeholder={
                <div className="absolute top-4 left-6 text-subtle pointer-events-none select-none">
                  Start writing…
                </div>
              }
              ErrorBoundary={LexicalErrorBoundary}
            />
          </div>
        </div>
      </div>

      {/* Plugins */}
      <ContentLoaderPlugin content={note.content} />
      <WritingSessionPlugin noteId={note.id} />
      <HistoryPlugin />
      <ListPlugin />
      <AutoSavePlugin
        noteId={note.id}
        title={newTitle}
        initialContent={note.content}
        setSaving={setSaving}
        setUnsavedChanges={setUnsavedChanges}
      />
    </LexicalComposer>
  );
}
