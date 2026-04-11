import { useState, useRef, useEffect } from 'react'
import { usePasteDetector } from '../hooks/usePasteDetector'
import { sessionAPI } from '../services/api'
import '../styles/Editor.css'

function Editor({ sessionId }) {
  const [content, setContent] = useState('')
  const [pasteCount, setPasteCount] = useState(0)
  const [saveStatus, setSaveStatus] = useState('Saved')
  const [lastPasteInfo, setLastPasteInfo] = useState(null)
  const textareaRef = useRef(null)
  const saveTimeoutRef = useRef(null)

  const { handlePaste, pasteEvents } = usePasteDetector(
    sessionId,
    (metadata) => {
      setPasteCount(prev => prev + 1)
      setLastPasteInfo({
        characterCount: metadata.characterCount,
        timestamp: new Date(metadata.timestamp).toLocaleTimeString()
      })
    }
  )

  // Auto-save content every 3 seconds
  useEffect(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
    
    setSaveStatus('Saving...')
    
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await sessionAPI.updateSession(sessionId, content)
        setSaveStatus('Saved')
      } catch (error) {
        setSaveStatus('Save failed')
        setTimeout(() => setSaveStatus('Saved'), 3000)
      }
    }, 3000)

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
    }
  }, [content, sessionId])

  return (
    <div className="editor-container">
      <div className="editor-header">
        <h2>Writing Session</h2>
        <div className="editor-stats">
          <span className="word-count">Words: {content.split(/\s+/).filter(w => w).length}</span>
          <span className="char-count">Characters: {content.length}</span>
          <span className="paste-count">Pastes: {pasteCount}</span>
          <span className={`save-status ${saveStatus === 'Saved' ? 'saved' : ''}`}>
            {saveStatus}
          </span>
        </div>
      </div>

      <textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onPaste={handlePaste}
        placeholder="Start typing... (or paste text to test paste detection)"
        className="editor-textarea"
      />

      {lastPasteInfo && (
        <div className="paste-notification">
          ✓ Paste detected: {lastPasteInfo.characterCount} characters at {lastPasteInfo.timestamp}
        </div>
      )}

      <div className="editor-info">
        <p className="privacy-notice">
          💾 Privacy: Only typing behavior metadata is recorded, never your actual text.
        </p>
      </div>
    </div>
  )
}

export default Editor
