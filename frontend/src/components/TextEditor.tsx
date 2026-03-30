import { useState } from 'react';
import './TextEditor.css'; 

function TextEditor() {
  const [content, setContent] = useState<string>('');
  const [pasteLogs, setPasteLogs] = useState<string[]>([]);

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(event.target.value);
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    event.preventDefault();
    const pastedText = event.clipboardData.getData('text');
    const newContent = content + pastedText;
    setContent(newContent);

    // Log the paste event for analysis
    const logMessage = `Paste event detected: ${pastedText.length} characters at ${new Date().toLocaleTimeString()}`;
    console.log(logMessage); 
    setPasteLogs((prevLogs) => [...prevLogs, logMessage]);
  };

  return (
    <>
    
    <div className="text-editor-container">
      <textarea
        className="text-editor-textarea"
        value={content}
        onChange={handleChange}
        onPaste={handlePaste}
        placeholder="Start writing content here..."
      ></textarea>
    </div>
    <div className="paste-log-display">
    {pasteLogs.map((log, index) => (
      <p key={index} className="paste-log-item">{log}</p>
    ))}
  </div>
  
  </>
  );
}

export default TextEditor;
