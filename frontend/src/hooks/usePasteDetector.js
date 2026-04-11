import { useCallback, useRef } from 'react'
import { sessionAPI } from '../services/api'

export function usePasteDetector(sessionId, onPasteDetected) {
  const pasteEventsRef = useRef([])

  const handlePaste = useCallback(async (e) => {
    e.preventDefault()

    const pastedText = e.clipboardData?.getData('text/plain') || ''
    const characterCount = pastedText.length
    
    if (characterCount === 0) return

    // Record ONLY metadata (never store the actual pasted text)
    const pasteEventMetadata = {
      timestamp: Date.now(),
      characterCount,
      position: e.target.selectionStart || 0
    }

    try {
      // Send to backend
      const response = await sessionAPI.recordPasteEvent(sessionId, pasteEventMetadata)
      
      // Update local state
      pasteEventsRef.current.push(response.data)
      
      // Insert text into editor
      const textarea = e.target
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const text = textarea.value

      textarea.value = text.substring(0, start) + pastedText + text.substring(end)
      textarea.selectionStart = textarea.selectionEnd = start + pastedText.length

      // Notify parent component
      if (onPasteDetected) {
        onPasteDetected(pasteEventMetadata)
      }
    } catch (error) {
      console.error('Failed to record paste event:', error)
      // Fallback: still insert the text even if logging failed
      const textarea = e.target
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const text = textarea.value
      textarea.value = text.substring(0, start) + pastedText + text.substring(end)
      textarea.selectionStart = textarea.selectionEnd = start + pastedText.length
    }
  }, [sessionId, onPasteDetected])

  return {
    handlePaste,
    pasteEvents: pasteEventsRef.current
  }
}
