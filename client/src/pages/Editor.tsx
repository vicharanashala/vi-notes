// Editor.tsx - the main writing editor with paste detection

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Editor() {
    const [text, setText] = useState('')
    const [pasteWarning, setPasteWarning] = useState('')
    const navigate = useNavigate()

    // count words - filter out empty strings from split
    const wordCount = text.trim() === '' ? 0 : text.trim().split(/\s+/).length
    const charCount = text.length

    const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
        // get the pasted text
        const pastedText = e.clipboardData.getData('text')
        const pastedLength = pastedText.length

        // show warning with how much content was pasted
        setPasteWarning(`⚠️ Pasted content detected! (${pastedLength} characters pasted)`)
    }

    const handleLogout = () => {
        // remove token and go back to login
        localStorage.removeItem('token')
        navigate('/login')
    }

    return (
        <div style={styles.container}>

            {/* top bar */}
            <div style={styles.topBar}>
                <h2 style={styles.title}>Vi-Notes Editor</h2>
                <button style={styles.logoutBtn} onClick={handleLogout}>
                    Logout
                </button>
            </div>

            {/* paste warning message */}
            {pasteWarning && (
                <div style={styles.warningBox}>
                    {pasteWarning}
                    {/* allow user to dismiss the warning */}
                    <span
                        style={styles.dismiss}
                        onClick={() => setPasteWarning('')}
                    >
                        ✕
                    </span>
                </div>
            )}

            {/* the actual writing area */}
            <textarea
                style={styles.textarea}
                placeholder="Start writing here..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                onPaste={handlePaste}
            />

            {/* word and character count */}
            <div style={styles.statsBar}>
                <span>Words: {wordCount}</span>
                <span>Characters: {charCount}</span>
            </div>

        </div>
    )
}

// simple inline styles for the editor
const styles: { [key: string]: React.CSSProperties } = {
    container: {
        maxWidth: '800px',
        margin: '40px auto',
        padding: '0 20px',
    },
    topBar: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
    },
    title: {
        color: '#333',
        fontSize: '22px',
    },
    logoutBtn: {
        padding: '8px 16px',
        backgroundColor: '#ef4444',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '14px',
    },
    warningBox: {
        backgroundColor: '#fff3cd',
        border: '1px solid #ffc107',
        color: '#856404',
        padding: '10px 16px',
        borderRadius: '6px',
        marginBottom: '12px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '14px',
    },
    dismiss: {
        cursor: 'pointer',
        fontWeight: 'bold',
        fontSize: '16px',
    },
    textarea: {
        width: '100%',
        height: '500px',
        padding: '20px',
        fontSize: '16px',
        lineHeight: '1.6',
        border: '1px solid #ddd',
        borderRadius: '8px',
        resize: 'none',
        outline: 'none',
        fontFamily: 'sans-serif',
        backgroundColor: 'white',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    },
    statsBar: {
        display: 'flex',
        gap: '20px',
        marginTop: '10px',
        color: '#888',
        fontSize: '13px',
        justifyContent: 'flex-end',
    },
}

export default Editor