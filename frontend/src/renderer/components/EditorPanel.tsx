import React from "react";
import type { ClipboardEventHandler, KeyboardEventHandler } from "react";

type EditorPanelProps = {
  title: string;
  onTitleChange: (value: string) => void;
  value: string;
  onChange: (value: string) => void;
  onKeyDown: KeyboardEventHandler<HTMLTextAreaElement>;
  onKeyUp: KeyboardEventHandler<HTMLTextAreaElement>;
  onPaste: ClipboardEventHandler<HTMLTextAreaElement>;
};

const EditorPanel = ({
  title,
  onTitleChange,
  value,
  onChange,
  onKeyDown,
  onKeyUp,
  onPaste
}: EditorPanelProps) => (
  <div className="editor-wrapper">
    <input
      className="editor-title"
      type="text"
      placeholder="Untitled Session"
      value={title}
      onChange={(e) => onTitleChange(e.target.value)}
      maxLength={120}
    />
    <textarea
      className="editor"
      placeholder="Start writing here..."
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onPaste={onPaste}
      spellCheck={true}
    />
  </div>
);

export default EditorPanel;
