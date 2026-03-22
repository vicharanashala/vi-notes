import React, { useState, ChangeEvent, KeyboardEvent, ClipboardEvent, useRef } from 'react';

// structure for our timing data
interface KeystrokeData {
  pressTime: number;
  releaseTime?: number;
  dwellTime?: number;
}

const Editor: React.FC = () => {
  const [content, setContent] = useState<string>('');
  
  // Feature #3: Store metadata without triggering re-renders
  // We use a Map to track multiple keys (in case someone types very fast)
  const pendingKeys = useRef<Map<string, number>>(new Map());
  const timingLogs = useRef<KeystrokeData[]>([]);

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
  };

  // FEATURE #3: CAPTURE KEYSTROKE TIMING 

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Record the exact millisecond the key was pressed
    const now = Date.now();
    
    // Use e.code (e.g., 'KeyA') instead of e.key to stay privacy-conscious
    // and to handle simultaneous key presses
    if (!pendingKeys.current.has(e.code)) {
      pendingKeys.current.set(e.code, now);
    }
  };

  const handleKeyUp = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const now = Date.now();
    const pressTime = pendingKeys.current.get(e.code);

    if (pressTime) {
      const dwellTime = now - pressTime;
      
      // Save the metadata
      timingLogs.current.push({
        pressTime,
        releaseTime: now,
        dwellTime
      });

      // Clear the pending key
      pendingKeys.current.delete(e.code);
      
      console.log(`Dwell time for ${e.code}: ${dwellTime}ms`);
    }
  };

  // FEATURE #4: DETECT PASTED TEXT 

  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const pastedText = e.clipboardData.getData('text');
    console.log(`ALERT: Pasted ${pastedText.length} characters.`);
    // We will save this event in Feature #5
  };

  const wordCount = content.trim().split(/\s+/).filter(word => word.length > 0).length;

  const scrollbarStyles = `
    .modern-scrollbar::-webkit-scrollbar {
      width: 6px;
    }
    .modern-scrollbar::-webkit-scrollbar-track {
      background: transparent;
    }
    .modern-scrollbar::-webkit-scrollbar-thumb {
      background-color: rgba(0, 0, 0, 0.1);
      border-radius: 10px;
    }
    .modern-scrollbar::-webkit-scrollbar-thumb:hover {
      background-color: rgba(0, 0, 0, 0.2);
    }
  `;
  
  return (
    <div style={styles.container}>
      <style>{scrollbarStyles}</style>

      <header style={styles.header}>
        <span style={styles.stats}>
          {wordCount} words | {content.length} characters | {timingLogs.current.length} events logged
        </span>
      </header>
      
      <textarea
        className="modern-scrollbar" // Connects to the styles above
        value={content}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onPaste={handlePaste}
        placeholder="Start typing... Your writing behavior is being analyzed."
        autoFocus
        style={styles.textarea}
        spellCheck="false"
      />
    </div>
  );
};

// ... (keep your existing styles object here)
const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column' as const,
    height: '100vh',
    width: '100vw',
    backgroundColor: '#FAFAFA',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  header: {
    padding: '20px 10vw',
    display: 'flex',
    justifyContent: 'flex-end',
    color: '#888',
    fontSize: '0.9rem',
  },
  stats: {
    backgroundColor: '#EEE',
    padding: '4px 12px',
    borderRadius: '12px',
  },
  textarea: {
    flex: 1,
    width: '100%',
    padding: '0 10vw 40px',
    boxSizing: 'border-box' as const,
    border: 'none',
    outline: 'none',
    resize: 'none' as const,
    fontSize: '1.25rem',
    lineHeight: '1.8',
    backgroundColor: 'transparent',
    color: '#333',
  }
};



export default Editor;