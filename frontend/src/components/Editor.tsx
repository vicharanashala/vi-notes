import React from 'react';
import '../styles/editor.css';

interface EditorProps {
  content: string;
  onChange: (content: string) => void;
  isRecording: boolean;
  disabled?: boolean;
  placeholder?: string;
}

/**
 * Minimal distraction-free editor component
 */
export const Editor: React.FC<EditorProps> = ({
  content,
  onChange,
  isRecording,
  disabled = false,
  placeholder = 'Start typing...',
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  const handlePaste = () => {
    // Paste events are automatically tracked by keystroke listener
    console.log('Paste detected');
  };

  return (
    <div className="editor-container">
      <textarea
        className={`editor-textarea ${isRecording ? 'recording' : ''}`}
        value={content}
        onChange={handleChange}
        onPaste={handlePaste}
        placeholder={placeholder}
        disabled={disabled}
        spellCheck="true"
        autoFocus
      />
    </div>
  );
};

export default Editor;
