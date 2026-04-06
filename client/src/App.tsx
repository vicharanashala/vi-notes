import { useState, useRef, useEffect } from 'react'
import './App.css'
 
const API = 'http://localhost:5000/api'
 
interface PasteEvent {
  time: string
  charCount: number
  preview: string
}
 
interface KeystrokeStats {
  avgSpeed: number
  totalKeystrokes: number
  longPauses: number
}
 
interface Session {
  _id: string
  createdAt: string
  title: string
  text: string
  keystrokeStats: KeystrokeStats
  pasteCount: number
  pasteEvents: PasteEvent[]
}
 
type Screen = 'login' | 'register' | 'home' | 'editor' | 'session-detail'
 
const Modal = ({ children, t }: { children: React.ReactNode, t: Record<string, string> }) => (
  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
    <div style={{ background: t.card, borderRadius: '12px', padding: '2rem', width: '380px', border: `1px solid ${t.border}`, boxShadow: '0 8px 32px rgba(0,0,0,0.18)' }}>
      {children}
    </div>
  </div>
)
 
function App() {
  const [screen, setScreen] = useState<Screen>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [userEmail, setUserEmail] = useState(localStorage.getItem('userEmail') || '')
  const [error, setError] = useState('')
  
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true')
  const [text, setText] = useState('')
  const [sessionTitle, setSessionTitle] = useState('')
  const [showTitleModal, setShowTitleModal] = useState(false)
  const [showDiscardDialog, setShowDiscardDialog] = useState(false)
  const [newSessionTitle, setNewSessionTitle] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [pasteEvents, setPasteEvents] = useState<PasteEvent[]>([])
  const [keystrokeStats, setKeystrokeStats] = useState<KeystrokeStats>({
    avgSpeed: 0, totalKeystrokes: 0, longPauses: 0,
  })
  const [sessions, setSessions] = useState<Session[]>([])
  const [savedMsg, setSavedMsg] = useState(false)
  const [selectedSession, setSelectedSession] = useState<Session | null>(null)
 
  const [showAccountModal, setShowAccountModal] = useState(false)
  const [accountAction, setAccountAction] = useState<'update-password' | 'delete-account' | null>(null)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [accountMsg, setAccountMsg] = useState('')
  const [accountError, setAccountError] = useState('')
 
  const lastKeyTime = useRef<number | null>(null)
  const intervals = useRef<number[]>([])
  const textareaRef = useRef<HTMLTextAreaElement>(null)
 
  const light = {
    bg: '#fafaf7', card: '#ffffff', sidebar: '#f4f3ee', text: '#1a1a2a',
    subtext: '#6b6b80', border: '#e4e4d8', primary: '#3d5a80',
    success: '#4a7c59', warning: '#b5762a', danger: '#9e2a2b', inputBg: '#ffffff',
  }
 
  const dark = {
    bg: '#141418', card: '#1e1e24', sidebar: '#18181f', text: '#e8e8e4',
    subtext: '#8888a0', border: '#2a2a38', primary: '#7b9cbe',
    success: '#6aab7e', warning: '#d4943a', danger: '#c04a4b', inputBg: '#1e1e24',
  }
 
  const t = darkMode ? dark : light
 
  
  const toggleDarkMode = () => {
    setDarkMode(prev => {
      localStorage.setItem('darkMode', String(!prev))
      return !prev
    })
  }
 
  useEffect(() => {
    if (token) { setScreen('home'); fetchSessions(token) }
  }, [])
 
  
  const fetchSessions = async (tok?: string) => {
    try {
      const res = await fetch(`${API}/sessions`, {
        headers: { Authorization: `Bearer ${tok ?? token}` }
      })
      const data = await res.json()
      if (Array.isArray(data)) setSessions(data)
    } catch { /* silent */ }
  }
 
  const handleAuth = async (type: 'login' | 'register') => {
    setError('')
    if (type === 'register' && password !== confirmPassword) {
      setError('Passwords do not match'); return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters'); return
    }
    try {
      const res = await fetch(`${API}/auth/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()
      if (!res.ok) { setError(data.message); return }
      localStorage.setItem('token', data.token)
      localStorage.setItem('userEmail', data.email)
      setToken(data.token)
      setUserEmail(data.email)
      setScreen('home')
      
      fetchSessions(data.token)
    } catch { setError('Something went wrong') }
  }
 
  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userEmail')
    setToken(''); setUserEmail('')
    setEmail(''); setPassword(''); setConfirmPassword('')
    setScreen('login')
    setText(''); setPasteEvents([])
    setKeystrokeStats({ avgSpeed: 0, totalKeystrokes: 0, longPauses: 0 })
    setSearchQuery('')
    setSessions([])
    setShowAccountModal(false)
    setAccountAction(null)
    setCurrentPassword(''); setNewPassword('')
    setAccountError(''); setAccountMsg('')
  }
 
  const handleUpdatePassword = async () => {
    setAccountError(''); setAccountMsg('')
    try {
      const res = await fetch(`${API}/auth/update-password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ currentPassword, newPassword })
      })
      const data = await res.json()
      if (!res.ok) { setAccountError(data.message); return }
      setAccountMsg('Password updated successfully!')
      setCurrentPassword(''); setNewPassword('')
    } catch { setAccountError('Something went wrong') }
  }
 
  const handleDeleteAccount = async () => {
    setAccountError(''); setAccountMsg('')
    try {
      const res = await fetch(`${API}/auth/delete-account`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ password: currentPassword })
      })
      const data = await res.json()
      if (!res.ok) { setAccountError(data.message); return }
      handleLogout()
    } catch { setAccountError('Something went wrong') }
  }
 
  const closeAccountModal = () => {
    setShowAccountModal(false)
    setAccountAction(null)
    setAccountError(''); setAccountMsg('')
    setCurrentPassword(''); setNewPassword('')
  }
 
  const startNewSession = () => {
    setNewSessionTitle('')
    setShowTitleModal(true)
  }
 
  const confirmNewSession = () => {
    if (!newSessionTitle.trim()) return
    setSessionTitle(newSessionTitle.trim())
    setText('')
    setPasteEvents([])
    setKeystrokeStats({ avgSpeed: 0, totalKeystrokes: 0, longPauses: 0 })
    lastKeyTime.current = null
    intervals.current = []
    setShowTitleModal(false)
    setScreen('editor')
  }
 
  const handleDiscard = () => setShowDiscardDialog(true)
 
  const confirmDiscard = () => {
    setText(''); setPasteEvents([])
    setKeystrokeStats({ avgSpeed: 0, totalKeystrokes: 0, longPauses: 0 })
    lastKeyTime.current = null; intervals.current = []
    setShowDiscardDialog(false)
    setScreen('home')
  }
 
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); return }
    if (e.repeat) return
    const now = Date.now()
    if (lastKeyTime.current !== null) {
      const interval = now - lastKeyTime.current
      if (interval < 5000) {
        intervals.current.push(interval)
        const avg = intervals.current.reduce((a, b) => a + b, 0) / intervals.current.length
        const cpm = avg > 0 ? Math.round(60000 / avg) : 0
        const longPauses = intervals.current.filter(i => i > 1000).length
        setKeystrokeStats({ avgSpeed: cpm, totalKeystrokes: intervals.current.length + 1, longPauses })
      }
    }
    lastKeyTime.current = now
  }
 
  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pastedText = e.clipboardData.getData('text')
    if (!pastedText) return
    setPasteEvents(prev => [{
      time: new Date().toLocaleTimeString(),
      charCount: pastedText.length,
      preview: pastedText.slice(0, 80) + (pastedText.length > 80 ? '...' : ''),
    }, ...prev])
  }
 
  const handleSave = async () => {
    if (!text.trim()) return
    try {
      const res = await fetch(`${API}/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title: sessionTitle,
          text,
          keystrokeStats,
          pasteCount: pasteEvents.length,
          pasteEvents,
          intervals: intervals.current,
        })
      })
      if (res.ok) {
        setSavedMsg(true)
        setTimeout(() => {
          setSavedMsg(false)
          setScreen('home')
          fetchSessions(token)
        }, 1500)
      }
    } catch { alert('Failed to save session') }
  }
 
  const getSpeedLabel = (cpm: number) => {
    if (cpm === 0) return { label: 'Not started', color: t.subtext }
    if (cpm < 100) return { label: 'Slow', color: t.warning }
    if (cpm < 300) return { label: 'Normal', color: t.success }
    return { label: 'Fast', color: t.primary }
  }
 
  const speed = getSpeedLabel(keystrokeStats.avgSpeed)
 
  const filteredSessions = sessions.filter(s =>
    (s.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.text || '').toLowerCase().includes(searchQuery.toLowerCase())
  )
 
  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '0.7rem 0.9rem', marginBottom: '0.9rem',
    borderRadius: '6px', border: `1px solid ${t.border}`,
    fontSize: '0.95rem', boxSizing: 'border-box',
    background: t.inputBg, color: t.text, outline: 'none',
  }
 
  // ── Session Detail ──
  if (screen === 'session-detail' && selectedSession) return (
    <div style={{ background: t.bg, minHeight: '100vh', color: t.text, fontFamily: 'sans-serif', padding: '2.5rem' }}>
      <div style={{ maxWidth: '780px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <button onClick={() => setScreen('home')} style={{ background: 'none', border: 'none', color: t.primary, cursor: 'pointer', fontSize: '0.95rem' }}>← Back</button>
          <button onClick={toggleDarkMode} style={{ background: 'none', border: `1px solid ${t.border}`, borderRadius: '6px', padding: '0.3rem 0.6rem', cursor: 'pointer', fontSize: '1rem' }}>
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>
 
        <div style={{ background: t.card, borderRadius: '12px', padding: '2.5rem', border: `1px solid ${t.border}` }}>
          <h2 style={{ margin: '0 0 0.25rem', fontFamily: 'Georgia, serif', fontSize: '1.6rem', color: t.text }}>
            {selectedSession.title || 'Untitled Session'}
          </h2>
          <p style={{ color: t.subtext, marginBottom: '2rem', fontSize: '0.85rem' }}>
            {new Date(selectedSession.createdAt).toLocaleString()}
          </p>
 
          <p style={{ fontSize: '0.7rem', color: t.subtext, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, marginBottom: '0.75rem' }}>Written Content</p>
          <div style={{ background: t.bg, borderRadius: '8px', padding: '1.25rem', marginBottom: '2rem', border: `1px solid ${t.border}`, whiteSpace: 'pre-wrap', lineHeight: '1.8', fontFamily: 'Georgia, serif', maxHeight: '280px', overflowY: 'auto', color: t.text }}>
            {selectedSession.text}
          </div>
 
          <p style={{ fontSize: '0.7rem', color: t.subtext, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, marginBottom: '0.75rem' }}>Session Metadata</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', marginBottom: '2rem' }}>
            {[
              { label: 'Keystrokes', value: selectedSession.keystrokeStats.totalKeystrokes },
              { label: 'Avg Speed', value: `${selectedSession.keystrokeStats.avgSpeed} cpm` },
              { label: 'Long Pauses', value: selectedSession.keystrokeStats.longPauses },
              { label: 'Total Pastes', value: selectedSession.pasteCount },
              { label: 'Words', value: selectedSession.text.trim().split(/\s+/).filter(Boolean).length },
              { label: 'Characters', value: selectedSession.text.length },
            ].map((item, i) => (
              <div key={i} style={{ background: t.bg, borderRadius: '8px', padding: '1rem', border: `1px solid ${t.border}`, textAlign: 'center' }}>
                <p style={{ fontWeight: 'bold', fontSize: '1.2rem', color: t.primary, margin: '0 0 0.2rem' }}>{item.value}</p>
                <p style={{ fontSize: '0.75rem', color: t.subtext, margin: 0 }}>{item.label}</p>
              </div>
            ))}
          </div>
 
          {selectedSession.pasteEvents && selectedSession.pasteEvents.length > 0 && (
            <>
              <p style={{ fontSize: '0.7rem', color: t.subtext, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, marginBottom: '0.75rem' }}>Paste Timeline</p>
              {selectedSession.pasteEvents.map((pe, i) => (
                <div key={i} style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: '8px', padding: '0.9rem', marginBottom: '0.6rem' }}>
                  <p style={{ fontSize: '0.75rem', color: t.subtext, margin: '0 0 0.3rem' }}>🕐 {pe.time} · {pe.charCount} characters</p>
                  <p style={{ fontSize: '0.9rem', color: t.text, margin: 0, fontFamily: 'Georgia, serif', wordBreak: 'break-word' }}>"{pe.preview}"</p>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  )
 
  // ── Auth ──
  if (screen === 'login' || screen === 'register') return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: t.bg, fontFamily: 'sans-serif' }}>
      <div style={{ background: t.card, padding: '2.5rem', borderRadius: '12px', border: `1px solid ${t.border}`, width: '360px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.6rem', color: t.text, fontFamily: 'Georgia, serif' }}>Vi-Notes</h1>
            <p style={{ margin: '0.25rem 0 0', color: t.subtext, fontSize: '0.85rem' }}>{screen === 'login' ? 'Sign in to continue' : 'Create your account'}</p>
          </div>
          <button onClick={toggleDarkMode} style={{ background: 'none', border: `1px solid ${t.border}`, borderRadius: '6px', padding: '0.3rem 0.5rem', cursor: 'pointer', fontSize: '1rem' }}>
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>
 
        {error && <div style={{ background: darkMode ? '#2a1010' : '#fdecea', border: `1px solid ${t.danger}`, borderRadius: '6px', padding: '0.65rem 0.9rem', marginBottom: '1rem', color: t.danger, fontSize: '0.85rem' }}>{error}</div>}

        <input type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} autoComplete="new-password" />

        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} autoComplete="new-password" />
        
        {screen === 'register' && <input type="password" placeholder="Confirm password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} style={inputStyle} />}
 
        <button onClick={() => handleAuth(screen)} style={{ width: '100%', padding: '0.75rem', background: t.primary, color: '#fff', border: 'none', borderRadius: '6px', fontSize: '0.95rem', cursor: 'pointer', fontWeight: 600 }}>
          {screen === 'login' ? 'Sign in' : 'Create account'}
        </button>
 
        <p style={{ textAlign: 'center', marginTop: '1.25rem', color: t.subtext, fontSize: '0.85rem' }}>
          {screen === 'login' ? 'No account? ' : 'Have an account? '}
          <span onClick={() => { setScreen(screen === 'login' ? 'register' : 'login'); setError('') }} style={{ color: t.primary, cursor: 'pointer' }}>
            {screen === 'login' ? 'Register' : 'Sign in'}
          </span>
        </p>
      </div>
    </div>
  )
 
  // ── Home ──
  if (screen === 'home') return (
    <div style={{ background: t.bg, minHeight: '100vh', color: t.text, fontFamily: 'sans-serif' }}>
      {showTitleModal && (
        <Modal t={t}>
          <h3 style={{ margin: '0 0 0.5rem', fontFamily: 'Georgia, serif', fontSize: '1.3rem', color: t.text }}>New Session</h3>
          <p style={{ color: t.subtext, fontSize: '0.85rem', margin: '0 0 1.25rem' }}>Give your session a title before you begin writing.</p>
          <input
            type="text"
            placeholder="Session title..."
            value={newSessionTitle}
            onChange={e => setNewSessionTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && confirmNewSession()}
            autoFocus
            style={{ ...inputStyle, marginBottom: '1.25rem' }}
          />
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button onClick={() => setShowTitleModal(false)} style={{ flex: 1, padding: '0.65rem', background: 'none', border: `1px solid ${t.border}`, borderRadius: '6px', cursor: 'pointer', color: t.text }}>Cancel</button>
            <button onClick={confirmNewSession} disabled={!newSessionTitle.trim()} style={{ flex: 1, padding: '0.65rem', background: newSessionTitle.trim() ? t.primary : t.border, color: '#fff', border: 'none', borderRadius: '6px', cursor: newSessionTitle.trim() ? 'pointer' : 'not-allowed', fontWeight: 600 }}>Start Writing</button>
          </div>
        </Modal>
      )}
 
      {showAccountModal && (
        <Modal t={t}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ margin: 0, fontFamily: 'Georgia, serif', fontSize: '1.2rem', color: t.text }}>Account Settings</h3>
            <button onClick={closeAccountModal} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: t.subtext }}>✕</button>
          </div>
 
          {!accountAction && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button onClick={() => setAccountAction('update-password')} style={{ padding: '0.7rem', background: t.primary, color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>Update Password</button>
              <button onClick={() => setAccountAction('delete-account')} style={{ padding: '0.7rem', background: 'none', border: `1px solid ${t.danger}`, borderRadius: '6px', cursor: 'pointer', color: t.danger, fontWeight: 600 }}>Delete Account</button>
            </div>
          )}
 
          {accountAction === 'update-password' && (
            <>
              <input type="password" placeholder="Current password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} style={inputStyle} />
              <input type="password" placeholder="New password" value={newPassword} onChange={e => setNewPassword(e.target.value)} style={inputStyle} />
              {accountError && <p style={{ color: t.danger, fontSize: '0.85rem', margin: '0 0 0.75rem' }}>{accountError}</p>}
              {accountMsg && <p style={{ color: t.success, fontSize: '0.85rem', margin: '0 0 0.75rem' }}>{accountMsg}</p>}
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button onClick={() => { setAccountAction(null); setAccountError(''); setAccountMsg('') }} style={{ flex: 1, padding: '0.65rem', background: 'none', border: `1px solid ${t.border}`, borderRadius: '6px', cursor: 'pointer', color: t.text }}>Back</button>
                <button onClick={handleUpdatePassword} style={{ flex: 1, padding: '0.65rem', background: t.primary, color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>Update</button>
              </div>
            </>
          )}
 
          {accountAction === 'delete-account' && (
            <>
              <p style={{ color: t.danger, fontSize: '0.85rem', margin: '0 0 1rem' }}>This will permanently delete your account and all sessions. Enter your password to confirm.</p>
              <input type="password" placeholder="Your password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} style={inputStyle} />
              {accountError && <p style={{ color: t.danger, fontSize: '0.85rem', margin: '0 0 0.75rem' }}>{accountError}</p>}
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button onClick={() => { setAccountAction(null); setAccountError('') }} style={{ flex: 1, padding: '0.65rem', background: 'none', border: `1px solid ${t.border}`, borderRadius: '6px', cursor: 'pointer', color: t.text }}>Back</button>
                <button onClick={handleDeleteAccount} style={{ flex: 1, padding: '0.65rem', background: t.danger, color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>Delete</button>
              </div>
            </>
          )}
        </Modal>
      )}
 
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 2rem', borderBottom: `1px solid ${t.border}`, background: t.card }}>
        <h1 style={{ margin: 0, fontSize: '1.3rem', fontFamily: 'Georgia, serif', color: t.text }}>Vi-Notes</h1>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <span style={{ color: t.subtext, fontSize: '0.85rem' }}>{userEmail}</span>
          <button onClick={toggleDarkMode} style={{ background: 'none', border: `1px solid ${t.border}`, borderRadius: '6px', padding: '0.3rem 0.6rem', cursor: 'pointer', fontSize: '1rem' }}>{darkMode ? '☀️' : '🌙'}</button>
          <button onClick={() => setShowAccountModal(true)} style={{ background: 'none', border: `1px solid ${t.border}`, borderRadius: '6px', padding: '0.3rem 0.65rem', cursor: 'pointer', color: t.subtext, fontSize: '0.85rem' }}>Account</button>
          <button onClick={handleLogout} style={{ background: 'none', border: `1px solid ${t.border}`, borderRadius: '6px', padding: '0.3rem 0.65rem', cursor: 'pointer', color: t.subtext, fontSize: '0.85rem' }}>Sign out</button>
        </div>
      </div>
 
      <div style={{ maxWidth: '720px', margin: '3rem auto', padding: '0 1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.1rem', color: t.text }}>Your Sessions</h2>
          <button onClick={startNewSession} style={{ padding: '0.6rem 1.25rem', background: t.primary, color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' }}>+ New Session</button>
        </div>
 
        <input
          type="text"
          placeholder="Search by title or content..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          style={{ ...inputStyle, marginBottom: '1.25rem' }}
        />
 
        {filteredSessions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', color: t.subtext }}>
            <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{searchQuery ? 'No sessions match your search.' : 'No sessions yet.'}</p>
            {!searchQuery && <p style={{ fontSize: '0.85rem' }}>Click "+ New Session" to start writing.</p>}
          </div>
        ) : (
          filteredSessions.map(session => (
            <div key={session._id} onClick={() => { setSelectedSession(session); setScreen('session-detail') }}
              style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: '10px', padding: '1.25rem 1.5rem', marginBottom: '0.75rem', cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 600, color: t.text, margin: '0 0 0.3rem', fontSize: '1rem', fontFamily: 'Georgia, serif' }}>
                    {session.title || 'Untitled Session'}
                  </p>
                  <p style={{ fontSize: '0.8rem', color: t.subtext, margin: '0 0 0.5rem' }}>{new Date(session.createdAt).toLocaleString()}</p>
                  <p style={{ fontSize: '0.85rem', color: t.subtext, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {session.text.slice(0, 80)}{session.text.length > 80 ? '...' : ''}
                  </p>
                </div>
                <div style={{ marginLeft: '1rem', textAlign: 'right', flexShrink: 0 }}>
                  <p style={{ fontSize: '0.75rem', color: t.subtext, margin: '0 0 0.2rem' }}>{session.keystrokeStats.totalKeystrokes} keystrokes</p>
                  {session.pasteCount > 0 && <p style={{ fontSize: '0.75rem', color: t.warning, margin: 0 }}>{session.pasteCount} paste(s)</p>}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
 
  // ── Editor ──
  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'sans-serif', background: t.bg, color: t.text }}>
      {showDiscardDialog && (
        <Modal t={t}>
          <h3 style={{ margin: '0 0 0.5rem', color: t.text, fontFamily: 'Georgia, serif' }}>Discard Session?</h3>
          <p style={{ color: t.subtext, fontSize: '0.9rem', margin: '0 0 1.5rem' }}>This will permanently delete everything you have written. This cannot be undone.</p>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button onClick={() => setShowDiscardDialog(false)} style={{ flex: 1, padding: '0.65rem', background: 'none', border: `1px solid ${t.border}`, borderRadius: '6px', cursor: 'pointer', color: t.text }}>Keep Writing</button>
            <button onClick={confirmDiscard} style={{ flex: 1, padding: '0.65rem', background: t.danger, color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>Discard</button>
          </div>
        </Modal>
      )}
 
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ margin: 0, fontFamily: 'Georgia, serif', fontSize: '1.4rem', color: t.text }}>{sessionTitle}</h2>
            <p style={{ margin: '0.2rem 0 0', color: t.subtext, fontSize: '0.8rem' }}>Session in progress — write freely</p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
            <button onClick={toggleDarkMode} style={{ background: 'none', border: `1px solid ${t.border}`, borderRadius: '6px', padding: '0.3rem 0.6rem', cursor: 'pointer', fontSize: '1rem' }}>{darkMode ? '☀️' : '🌙'}</button>
            <button onClick={handleDiscard} style={{ padding: '0.4rem 1rem', background: 'none', border: `1px solid ${t.danger}`, borderRadius: '6px', cursor: 'pointer', color: t.danger, fontSize: '0.85rem' }}>Discard</button>
            <button onClick={handleSave} disabled={!text.trim() || savedMsg} style={{ padding: '0.4rem 1.25rem', background: text.trim() ? t.primary : t.border, color: '#fff', border: 'none', borderRadius: '6px', cursor: text.trim() ? 'pointer' : 'not-allowed', fontSize: '0.85rem', fontWeight: 600 }}>
              {savedMsg ? 'Saved!' : 'Save'}
            </button>
          </div>
        </div>
 
        <textarea
          ref={textareaRef}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder="Start writing..."
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          style={{ flex: 1, padding: '1.25rem', fontSize: '1.05rem', borderRadius: '10px', border: `1px solid ${t.border}`, resize: 'none', outline: 'none', background: t.card, color: t.text, lineHeight: '1.8', fontFamily: 'Georgia, serif' }}
        />
        <p style={{ color: t.subtext, fontSize: '0.8rem', marginTop: '0.5rem' }}>
          {text.length} characters · {text.trim().split(/\s+/).filter(Boolean).length} words
        </p>
      </div>
 
      {/* Sidebar */}
      <div style={{ width: '300px', borderLeft: `1px solid ${t.border}`, display: 'flex', flexDirection: 'column', background: t.sidebar }}>
        <div style={{ padding: '0.9rem 1.25rem', borderBottom: `1px solid ${t.border}`, fontWeight: 600, fontSize: '0.85rem', color: t.text }}>
          Monitor
        </div>
 
        <div style={{ padding: '1.25rem', overflowY: 'auto', flex: 1 }}>
          <p style={{ fontSize: '0.7rem', color: t.subtext, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem', fontWeight: 600 }}>Keystroke Timing</p>
          <div style={{ background: t.card, borderRadius: '8px', padding: '1rem', marginBottom: '1.25rem', border: `1px solid ${t.border}` }}>
            <p style={{ marginBottom: '0.4rem', fontSize: '0.9rem', color: t.text }}>Keystrokes: <strong>{keystrokeStats.totalKeystrokes}</strong></p>
            <p style={{ marginBottom: '0.4rem', fontSize: '0.9rem', color: t.text }}>Speed: <strong style={{ color: speed.color }}>{keystrokeStats.avgSpeed} cpm</strong> <span style={{ color: t.subtext, fontSize: '0.8rem' }}>({speed.label})</span></p>
            <p style={{ fontSize: '0.9rem', color: t.text }}>Long pauses: <strong>{keystrokeStats.longPauses}</strong></p>
          </div>
 
          <p style={{ fontSize: '0.7rem', color: t.subtext, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem', fontWeight: 600 }}>Paste Events</p>
          {pasteEvents.length === 0 ? (
            <p style={{ color: t.subtext, fontSize: '0.85rem' }}>No paste events yet.</p>
          ) : (
            pasteEvents.map((event, i) => (
              <div key={i} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: '8px', padding: '0.75rem', marginBottom: '0.6rem' }}>
                <p style={{ margin: '0 0 0.2rem', fontWeight: 600, color: t.warning, fontSize: '0.8rem' }}>Paste detected</p>
                <p style={{ margin: '0 0 0.2rem', fontSize: '0.75rem', color: t.subtext }}>{event.time} · {event.charCount} chars</p>
                <p style={{ margin: 0, fontSize: '0.8rem', color: t.text, wordBreak: 'break-word' }}>"{event.preview}"</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
 
export default App