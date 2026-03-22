import { useEffect, useMemo, useRef, useState } from 'react'
import {
  addEvents,
  createSession,
  getReport,
  login,
  register,
  updateSession,
  type KeystrokeEvent,
} from './lib/api'
import {
  clearToken,
  clearUser,
  loadToken,
  loadUser,
  saveToken,
  saveUser,
  type StoredUser,
} from './lib/storage'

function classifyKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
  if (e.key === 'Backspace') return { keyType: 'BACKSPACE' }
  if (e.key === 'Enter') return { keyType: 'ENTER' }
  if (e.key === 'Tab') return { keyType: 'TAB' }
  if (e.key.startsWith('Arrow')) return { keyType: 'ARROW', key: e.key }
  if (e.key === 'Escape') return { keyType: 'ESCAPE' }
  if (e.key === 'Delete') return { keyType: 'DELETE' }
  if (e.key === 'Home' || e.key === 'End') return { keyType: 'NAV', key: e.key }
  if (e.key === 'PageUp' || e.key === 'PageDown') return { keyType: 'NAV', key: e.key }
  if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
    return { keyType: 'CHAR' }
  }
  return { keyType: 'OTHER', key: e.key }
}

function App() {
  const [token, setToken] = useState<string | null>(() => loadToken())
  const [user, setUser] = useState<StoredUser | null>(() => loadUser())
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [authBusy, setAuthBusy] = useState(false)

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [report, setReport] = useState<any | null>(null)
  const [editorError, setEditorError] = useState<string | null>(null)
  const [editorBusy, setEditorBusy] = useState(false)

  const eventsBufferRef = useRef<KeystrokeEvent[]>([])
  const lastLenRef = useRef<number>(0)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  const isAuthed = Boolean(token)

  const stats = useMemo(() => {
    const words = content.trim() ? content.trim().split(/\s+/).length : 0
    return { chars: content.length, words }
  }, [content])

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault()
    setAuthError(null)
    setAuthBusy(true)
    try {
      const resp =
        authMode === 'register'
          ? await register(authName, authEmail, authPassword)
          : await login(authEmail, authPassword)
      saveToken(resp.token)
      saveUser(resp.user)
      setToken(resp.token)
      setUser(resp.user)
      setAuthPassword('')
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'auth_error')
    } finally {
      setAuthBusy(false)
    }
  }

  function logout() {
    setToken(null)
    setUser(null)
    clearToken()
    clearUser()
    setSessionId(null)
    setReport(null)
    eventsBufferRef.current = []
  }

  function pushEvent(evt: KeystrokeEvent) {
    if (!sessionId) return
    eventsBufferRef.current.push(evt)
  }

  async function flushEvents() {
    if (!token || !sessionId) return
    const batch = eventsBufferRef.current
    if (batch.length === 0) return
    eventsBufferRef.current = []
    try {
      await addEvents(token, sessionId, batch)
    } catch {
      eventsBufferRef.current = [...batch, ...eventsBufferRef.current]
    }
  }

  useEffect(() => {
    if (!token || !sessionId) return
    const id = window.setInterval(() => {
      flushEvents()
    }, 5000)
    return () => window.clearInterval(id)
  }, [token, sessionId])

  async function startSession() {
    if (!token) return
    setEditorError(null)
    setEditorBusy(true)
    try {
      const resp = await createSession(token, title)
      setSessionId(resp.sessionId)
      setReport(null)
      eventsBufferRef.current = []
      lastLenRef.current = content.length
      pushEvent({ t: Date.now(), type: 'input', meta: { delta: 0, init: true } })
      textareaRef.current?.focus()
    } catch (err) {
      setEditorError(err instanceof Error ? err.message : 'start_error')
    } finally {
      setEditorBusy(false)
    }
  }

  async function endSession() {
    if (!token || !sessionId) return
    setEditorError(null)
    setEditorBusy(true)
    try {
      await flushEvents()
      await updateSession(token, sessionId, {
        title,
        content,
        endedAt: new Date().toISOString(),
      })
      const rep = await getReport(token, sessionId)
      setReport(rep.report)
      setSessionId(null)
      eventsBufferRef.current = []
    } catch (err) {
      setEditorError(err instanceof Error ? err.message : 'end_error')
    } finally {
      setEditorBusy(false)
    }
  }

  return (
    <div className="min-h-full bg-neutral-50 text-neutral-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-baseline gap-2">
            <div className="text-lg font-semibold">Vi-Notes</div>
            <div className="text-xs text-neutral-500">authenticity via writing behavior</div>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <div className="text-sm text-neutral-600">{user.name}</div>
            ) : null}
            {isAuthed ? (
              <button
                className="rounded-md border px-3 py-1.5 text-sm hover:bg-neutral-50"
                onClick={logout}
              >
                Logout
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {!isAuthed ? (
          <div className="mx-auto max-w-md rounded-lg border bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h1 className="text-base font-semibold">
                {authMode === 'login' ? 'Login' : 'Create account'}
              </h1>
              <button
                className="text-sm text-neutral-600 underline"
                onClick={() => {
                  setAuthError(null)
                  setAuthMode((m) => (m === 'login' ? 'register' : 'login'))
                }}
              >
                {authMode === 'login' ? 'Register' : 'Login'}
              </button>
            </div>

            <form className="space-y-3" onSubmit={handleAuthSubmit}>
              {authMode === 'register' ? (
                <div>
                  <label className="mb-1 block text-sm text-neutral-700">Name</label>
                  <input
                    className="w-full rounded-md border px-3 py-2 text-sm"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                  />
                </div>
              ) : null}
              <div>
                <label className="mb-1 block text-sm text-neutral-700">Email</label>
                <input
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-neutral-700">Password</label>
                <input
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                  required
                />
                <div className="mt-1 text-xs text-neutral-500">Minimum 6 characters.</div>
              </div>

              {authError ? (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {authError}
                </div>
              ) : null}

              <button
                className="w-full rounded-md bg-neutral-900 px-3 py-2 text-sm text-white disabled:opacity-50"
                type="submit"
                disabled={authBusy}
              >
                {authBusy ? 'Please wait…' : authMode === 'login' ? 'Login' : 'Register'}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-lg border bg-white p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex-1">
                  <label className="mb-1 block text-sm text-neutral-700">Session title</label>
                  <input
                    className="w-full rounded-md border px-3 py-2 text-sm"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Assignment draft"
                    disabled={editorBusy}
                  />
                </div>
                <div className="flex items-center gap-2">
                  {!sessionId ? (
                    <button
                      className="rounded-md bg-neutral-900 px-3 py-2 text-sm text-white disabled:opacity-50"
                      onClick={startSession}
                      disabled={editorBusy}
                    >
                      Start session
                    </button>
                  ) : (
                    <button
                      className="rounded-md bg-neutral-900 px-3 py-2 text-sm text-white disabled:opacity-50"
                      onClick={endSession}
                      disabled={editorBusy}
                    >
                      End session
                    </button>
                  )}
                  <button
                    className="rounded-md border px-3 py-2 text-sm hover:bg-neutral-50 disabled:opacity-50"
                    onClick={async () => {
                      await flushEvents()
                    }}
                    disabled={!sessionId || editorBusy}
                  >
                    Sync
                  </button>
                </div>
              </div>

              <div className="mt-3 grid gap-2 text-xs text-neutral-600 sm:grid-cols-3">
                <div>
                  Status:{' '}
                  {sessionId ? (
                    <span className="font-medium text-neutral-900">Recording</span>
                  ) : (
                    <span className="font-medium text-neutral-900">Idle</span>
                  )}
                </div>
                <div>Chars: {stats.chars} · Words: {stats.words}</div>
                <div>Buffered events: {eventsBufferRef.current.length}</div>
              </div>

              {editorError ? (
                <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {editorError}
                </div>
              ) : null}
            </div>

            <div className="rounded-lg border bg-white p-4">
              <textarea
                ref={textareaRef}
                className="h-[55vh] w-full resize-none rounded-md border px-3 py-3 text-sm leading-6 outline-none focus:ring-2 focus:ring-neutral-200"
                placeholder="Write freely. Start a session to capture keystroke timing."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onKeyDown={(e) => {
                  if (!sessionId) return
                  const classified = classifyKey(e)
                  pushEvent({
                    t: Date.now(),
                    type: 'keydown',
                    keyType: classified.keyType,
                    key: classified.key,
                    meta: { ctrl: e.ctrlKey, alt: e.altKey, shift: e.shiftKey, meta: e.metaKey },
                  })
                  if (eventsBufferRef.current.length >= 200) {
                    flushEvents()
                  }
                }}
                onInput={() => {
                  if (!sessionId) return
                  const nextLen = textareaRef.current?.value.length ?? content.length
                  const delta = nextLen - lastLenRef.current
                  lastLenRef.current = nextLen
                  pushEvent({ t: Date.now(), type: 'input', meta: { delta } })
                }}
                onPaste={(e) => {
                  if (!sessionId) return
                  const text = e.clipboardData.getData('text') || ''
                  pushEvent({ t: Date.now(), type: 'paste', meta: { len: text.length } })
                }}
                onCut={() => {
                  if (!sessionId) return
                  const el = textareaRef.current
                  if (!el) return
                  const len = Math.max(0, (el.selectionEnd || 0) - (el.selectionStart || 0))
                  pushEvent({ t: Date.now(), type: 'cut', meta: { len } })
                }}
                disabled={editorBusy}
              />
              <div className="mt-2 text-xs text-neutral-500">
                Privacy note: the app records timing + event metadata; the editor text is saved only when you end the session.
              </div>
            </div>

            {report ? (
              <div className="rounded-lg border bg-white p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-base font-semibold">Session report</h2>
                  <div className="text-xs text-neutral-500">Heuristic (no AI/ML)</div>
                </div>
                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <div className="rounded-md border bg-neutral-50 p-3">
                    <div className="text-xs text-neutral-500">Summary</div>
                    <div className="mt-1">
                      Duration: {Math.round((report.summary.durationMs || 0) / 1000)}s
                    </div>
                    <div>Chars: {report.summary.totalChars}</div>
                    <div>Chars/min: {report.summary.charsPerMinute}</div>
                  </div>
                  <div className="rounded-md border bg-neutral-50 p-3">
                    <div className="text-xs text-neutral-500">Signals</div>
                    <div className="mt-1">Keydowns: {report.signals.keydowns}</div>
                    <div>Backspaces: {report.signals.backspaces}</div>
                    <div>Pastes: {report.signals.pastes} (chars: {report.signals.pastedChars})</div>
                    <div>Big pauses: {report.signals.bigPauses}</div>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="text-xs text-neutral-500">Flags</div>
                  {report.suspicious?.length ? (
                    <ul className="mt-1 list-disc pl-5 text-sm">
                      {report.suspicious.map((s: string) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  ) : (
                    <div className="mt-1 text-sm text-neutral-700">No suspicious patterns flagged.</div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
