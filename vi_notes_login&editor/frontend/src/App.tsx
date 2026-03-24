import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import './App.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000'
const AUTH_KEY = 'vi-notes-auth'

type User = {
  id: string
  email: string
}

type AuthPayload = {
  token: string
  user: User
}

function App() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [token, setToken] = useState('')
  const [user, setUser] = useState<User | null>(null)

  const [text, setText] = useState('')
  const [saveState, setSaveState] = useState('Ready')
  const [draftLoaded, setDraftLoaded] = useState(false)

  useEffect(() => {
    const savedAuth = window.localStorage.getItem(AUTH_KEY)
    if (!savedAuth) {
      return
    }

    try {
      const parsed = JSON.parse(savedAuth) as AuthPayload
      if (parsed.token && parsed.user?.email) {
        setToken(parsed.token)
        setUser(parsed.user)
      }
    } catch {
      window.localStorage.removeItem(AUTH_KEY)
    }
  }, [])

  useEffect(() => {
    if (!token) {
      setDraftLoaded(false)
      setText('')
      setSaveState('Ready')
      return
    }

    const controller = new AbortController()

    const loadDraft = async () => {
      try {
        setSaveState('Loading your draft...')
        const response = await fetch(`${API_BASE_URL}/api/drafts/me`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('Could not load draft')
        }

        const payload = (await response.json()) as { text: string }
        setText(payload.text ?? '')
        setSaveState('Draft loaded from account')
        setDraftLoaded(true)
      } catch {
        if (!controller.signal.aborted) {
          setSaveState('Unable to load draft')
          setDraftLoaded(true)
        }
      }
    }

    loadDraft()

    return () => {
      controller.abort()
    }
  }, [token])

  useEffect(() => {
    if (!token || !draftLoaded) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      fetch(`${API_BASE_URL}/api/drafts/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text }),
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error('Save failed')
          }
          setSaveState('Draft saved to account')
        })
        .catch(() => {
          setSaveState('Save failed - retrying on next change')
        })
    }, 500)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [text, token, draftLoaded])

  const onAuthSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAuthError('')

    if (!email.trim() || !password.trim()) {
      setAuthError('Email and password are required')
      return
    }

    const endpoint = mode === 'register' ? 'register' : 'login'

    try {
      setAuthLoading(true)
      const response = await fetch(`${API_BASE_URL}/api/auth/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      })

      const payload = (await response.json()) as AuthPayload | { message?: string }

      if (!response.ok) {
        const message = 'message' in payload ? payload.message : 'Authentication failed'
        throw new Error(message || 'Authentication failed')
      }

      const authPayload = payload as AuthPayload
      setToken(authPayload.token)
      setUser(authPayload.user)
      window.localStorage.setItem(AUTH_KEY, JSON.stringify(authPayload))
      setPassword('')
    } catch (error) {
      if (error instanceof Error) {
        setAuthError(error.message)
      } else {
        setAuthError('Authentication failed')
      }
    } finally {
      setAuthLoading(false)
    }
  }

  const onLogout = () => {
    setToken('')
    setUser(null)
    setEmail('')
    setPassword('')
    setText('')
    setDraftLoaded(false)
    setAuthError('')
    window.localStorage.removeItem(AUTH_KEY)
  }

  const onTextChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setText(event.target.value)
    setSaveState('Typing...')
  }

  const words = useMemo(() => {
    const trimmed = text.trim()
    if (!trimmed) {
      return 0
    }
    return trimmed.split(/\s+/).length
  }, [text])

  const characters = text.length

  if (!user) {
    return (
      <main className="editor-shell">
        <header className="editor-header">
          <div>
            <h1>Vi-Notes</h1>
            <p>Sign up or log in to save your writing sessions.</p>
          </div>
        </header>

        <section className="auth-card">
          <h2>{mode === 'register' ? 'Create account' : 'Welcome back'}</h2>
          <form className="auth-form" onSubmit={onAuthSubmit}>
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 6 characters"
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                required
              />
            </label>

            {authError ? <p className="auth-error">{authError}</p> : null}

            <button type="submit" disabled={authLoading}>
              {authLoading
                ? 'Please wait...'
                : mode === 'register'
                  ? 'Create account'
                  : 'Log in'}
            </button>
          </form>

          <p className="auth-switch">
            {mode === 'register' ? 'Already have an account?' : 'Need an account?'}{' '}
            <button
              type="button"
              className="link-button"
              onClick={() => {
                setMode(mode === 'register' ? 'login' : 'register')
                setAuthError('')
              }}
            >
              {mode === 'register' ? 'Log in here' : 'Sign up here'}
            </button>
          </p>
        </section>
      </main>
    )
  }

  return (
    <main className="editor-shell">
      <header className="editor-header">
        <div>
          <h1>Vi-Notes</h1>
          <p>Signed in as {user.email}</p>
        </div>
        <button type="button" className="logout-button" onClick={onLogout}>
          Log out
        </button>
      </header>

      <section className="status-row">
        <span>{saveState}</span>
        <span>Words: {words}</span>
      </section>

      <textarea
        className="editor"
        value={text}
        onChange={onTextChange}
        placeholder="Start writing..."
        spellCheck={true}
      />

      <footer className="editor-footer">Characters: {characters}</footer>
    </main>
  )
}

export default App
