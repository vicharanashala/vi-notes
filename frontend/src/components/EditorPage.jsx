import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { sessionAPI } from '../services/api'
import Editor from './Editor'
import '../styles/EditorPage.css'

function EditorPage() {
  const [sessions, setSessions] = useState([])
  const [currentSessionId, setCurrentSessionId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { logout } = useAuth()

  // Load sessions on mount
  useEffect(() => {
    loadSessions()
  }, [])

  const loadSessions = async () => {
    try {
      setLoading(true)
      const response = await sessionAPI.getSessions()
      setSessions(response.data)
      if (response.data.length > 0) {
        setCurrentSessionId(response.data[0]._id)
      }
    } catch (err) {
      setError('Failed to load sessions')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const createNewSession = async () => {
    try {
      const response = await sessionAPI.createSession('')
      setSessions([response.data, ...sessions])
      setCurrentSessionId(response.data._id)
    } catch (err) {
      setError('Failed to create session')
      console.error(err)
    }
  }

  const deleteSession = async (sessionId) => {
    try {
      await sessionAPI.deleteSession(sessionId)
      setSessions(sessions.filter(s => s._id !== sessionId))
      if (currentSessionId === sessionId) {
        setCurrentSessionId(sessions.length > 1 ? sessions[0]._id : null)
      }
    } catch (err) {
      setError('Failed to delete session')
      console.error(err)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (loading) return <div className="loading">Loading sessions...</div>

  return (
    <div className="editor-page">
      <div className="sidebar">
        <div className="sidebar-header">
          <h1>Vi-Notes</h1>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>

        <button onClick={createNewSession} className="new-session-btn">
          + New Session
        </button>

        <div className="sessions-list">
          <h3>Sessions</h3>
          {sessions.length === 0 ? (
            <p className="no-sessions">No sessions yet</p>
          ) : (
            sessions.map(session => (
              <div
                key={session._id}
                className={`session-item ${currentSessionId === session._id ? 'active' : ''}`}
              >
                <div
                  className="session-link"
                  onClick={() => setCurrentSessionId(session._id)}
                >
                  <div className="session-title">
                    {session.content?.substring(0, 30) || 'Untitled'}...
                  </div>
                  <div className="session-date">
                    {new Date(session.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <button
                  className="delete-btn"
                  onClick={() => deleteSession(session._id)}
                  title="Delete session"
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="editor-main">
        {error && <div className="error-banner">{error}</div>}
        {currentSessionId ? (
          <Editor sessionId={currentSessionId} />
        ) : (
          <div className="no-session">
            <p>No session selected. Create a new one to start writing.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default EditorPage
