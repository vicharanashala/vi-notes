import { useState } from 'react'

function Editor() {
  const [text, setText] = useState('')
  const [pasteWarning, setPasteWarning] = useState('')

  // count words — filter out empty strings from extra spaces
  const wordCount = text.trim() === '' ? 0 : text.trim().split(/\s+/).length
  const charCount = text.length

  function handlePaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const pastedText = e.clipboardData.getData('text')

    // capture how long the pasted content is
    const pastedLength = pastedText.length

    if (pastedLength > 0) {
      setPasteWarning(`⚠️ Pasted content detected (${pastedLength} characters)`)
    }
  }

  function handleLogout() {
    localStorage.removeItem('token')
    window.location.href = '/login'
  }

  return (
    <div style={{ maxWidth: '800px', margin: '40px auto', padding: '20px' }}>

      {/* header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0 }}>Vi-Notes Editor</h2>
        <button onClick={handleLogout} style={{ padding: '6px 12px', cursor: 'pointer' }}>
          Logout
        </button>
      </div>

      {/* paste warning — only shows when paste is detected */}
      {pasteWarning && (
        <div style={{
          backgroundColor: '#fff3cd',
          border: '1px solid #ffc107',
          padding: '10px',
          marginBottom: '10px',
          borderRadius: '4px'
        }}>
          {pasteWarning}
        </div>
      )}

      {/* the main writing area */}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onPaste={handlePaste}
        placeholder="Start writing here..."
        style={{
          width: '100%',
          height: '400px',
          padding: '15px',
          fontSize: '16px',
          lineHeight: '1.6',
          border: '1px solid #ccc',
          borderRadius: '4px',
          resize: 'vertical',  // let user resize vertically
          boxSizing: 'border-box'
        }}
      />

      {/* word and character count */}
      <div style={{ display: 'flex', gap: '20px', marginTop: '10px', color: '#666', fontSize: '14px' }}>
        <span>Words: {wordCount}</span>
        <span>Characters: {charCount}</span>
      </div>

    </div>
  )
}

export default Editor