import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:5001/api/notes';

export default function TextEditor() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [notes, setNotes] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(''); // 'saved' | 'saving' | ''
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const saveTimer = useRef(null);
  const textareaRef = useRef(null);

  // ── Load all notes ──────────────────────────────────────────────
  const fetchNotes = useCallback(async () => {
    try {
      const res = await axios.get(API);
      setNotes(res.data);
      if (res.data.length > 0 && !activeId) {
        openNote(res.data[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [activeId]);

  useEffect(() => {
    fetchNotes();
  }, []);

  // ── Open a note into the editor ────────────────────────────────
  const openNote = (note) => {
    setActiveId(note._id);
    setTitle(note.title);
    setContent(note.content);
    setSaveStatus('');
  };

  // ── Auto-save on typing (debounced 1 s) ───────────────────────
  const scheduleSave = useCallback((newTitle, newContent) => {
    if (!activeId) return;
    setSaveStatus('saving');
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        setSaving(true);
        const res = await axios.put(`${API}/${activeId}`, {
          title: newTitle,
          content: newContent,
        });
        setNotes((prev) =>
          prev.map((n) => (n._id === activeId ? res.data : n))
        );
        setSaveStatus('saved');
      } catch (e) {
        console.error(e);
        setSaveStatus('');
      } finally {
        setSaving(false);
      }
    }, 1000);
  }, [activeId]);

  const handleTitleChange = (e) => {
    setTitle(e.target.value);
    scheduleSave(e.target.value, content);
  };

  const handleContentChange = (e) => {
    setContent(e.target.value);
    scheduleSave(title, e.target.value);
  };

  // ── Create new note ────────────────────────────────────────────
  const createNote = async () => {
    try {
      const res = await axios.post(API, { title: 'Untitled', content: '' });
      setNotes((prev) => [res.data, ...prev]);
      openNote(res.data);
      setTimeout(() => textareaRef.current?.focus(), 100);
    } catch (e) {
      console.error(e);
    }
  };

  // ── Delete note ────────────────────────────────────────────────
  const deleteNote = async (id, e) => {
    e.stopPropagation();
    try {
      await axios.delete(`${API}/${id}`);
      const remaining = notes.filter((n) => n._id !== id);
      setNotes(remaining);
      if (activeId === id) {
        if (remaining.length > 0) openNote(remaining[0]);
        else { setActiveId(null); setTitle(''); setContent(''); }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;

  return (
    <div className="te-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=DM+Mono:wght@300;400&family=Inter:wght@300;400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .te-root {
          height: 100vh;
          background: #0a0a0a;
          font-family: 'Inter', sans-serif;
          color: #f0ece3;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        /* ── NAV ─────────────────────────────────────── */
        .te-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 24px;
          height: 52px;
          border-bottom: 1px solid rgba(255,255,255,0.07);
          background: rgba(10,10,10,0.95);
          backdrop-filter: blur(16px);
          flex-shrink: 0;
          z-index: 20;
        }

        .te-nav-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .te-brand {
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #f0ece3;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          text-decoration: none;
        }

        .te-brand-dot {
          width: 7px;
          height: 7px;
          background: #f5c842;
          border-radius: 50%;
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.4); }
        }

        .te-toggle-btn {
          background: none;
          border: none;
          color: rgba(240,236,227,0.45);
          cursor: pointer;
          padding: 6px;
          display: flex;
          align-items: center;
          transition: color 0.2s;
          border-radius: 4px;
        }

        .te-toggle-btn:hover { color: #f0ece3; background: rgba(255,255,255,0.06); }

        .te-nav-right {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .te-save-indicator {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          transition: all 0.3s;
        }

        .te-save-indicator.saved { color: #6ee7a0; }
        .te-save-indicator.saving { color: #f5c842; animation: blink 0.8s ease-in-out infinite; }
        .te-save-indicator.hidden { opacity: 0; }

        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }

        .te-back-btn {
          background: none;
          border: 1px solid rgba(255,255,255,0.12);
          color: rgba(240,236,227,0.55);
          padding: 6px 14px;
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.1em;
          cursor: pointer;
          transition: all 0.2s;
          text-transform: uppercase;
          border-radius: 2px;
        }

        .te-back-btn:hover { border-color: #f5c842; color: #f5c842; }

        .te-logout-btn {
          background: none;
          border: none;
          color: rgba(240,236,227,0.4);
          padding: 6px 10px;
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.1em;
          cursor: pointer;
          transition: all 0.2s;
          text-transform: uppercase;
        }

        .te-logout-btn:hover { color: rgba(240,236,227,0.8); }

        /* ── BODY ─────────────────────────────────────── */
        .te-body {
          flex: 1;
          display: flex;
          overflow: hidden;
        }

        /* ── SIDEBAR ──────────────────────────────────── */
        .te-sidebar {
          width: 240px;
          flex-shrink: 0;
          background: #111;
          border-right: 1px solid rgba(255,255,255,0.07);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          transition: width 0.3s ease, opacity 0.3s ease;
        }

        .te-sidebar.collapsed {
          width: 0;
          opacity: 0;
          pointer-events: none;
        }

        .te-sidebar-header {
          padding: 16px 16px 12px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          flex-shrink: 0;
        }

        .te-sidebar-title {
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(240,236,227,0.3);
          margin-bottom: 10px;
        }

        .te-new-btn {
          width: 100%;
          background: rgba(245,200,66,0.1);
          border: 1px solid rgba(245,200,66,0.25);
          color: #f5c842;
          padding: 8px 12px;
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          border-radius: 2px;
        }

        .te-new-btn:hover {
          background: rgba(245,200,66,0.18);
          border-color: rgba(245,200,66,0.5);
        }

        .te-notes-list {
          flex: 1;
          overflow-y: auto;
          padding: 8px;
        }

        .te-notes-list::-webkit-scrollbar { width: 3px; }
        .te-notes-list::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 99px; }

        .te-note-item {
          padding: 10px 12px;
          border-radius: 4px;
          cursor: pointer;
          transition: background 0.15s;
          position: relative;
          border: 1px solid transparent;
          margin-bottom: 2px;
          group: true;
        }

        .te-note-item:hover {
          background: rgba(255,255,255,0.04);
        }

        .te-note-item.active {
          background: rgba(245,200,66,0.07);
          border-color: rgba(245,200,66,0.2);
        }

        .te-note-item-title {
          font-size: 12px;
          font-weight: 500;
          color: rgba(240,236,227,0.85);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-bottom: 4px;
        }

        .te-note-item.active .te-note-item-title {
          color: #f5c842;
        }

        .te-note-item-date {
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          color: rgba(240,236,227,0.25);
          letter-spacing: 0.05em;
        }

        .te-delete-btn {
          position: absolute;
          right: 8px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: rgba(240,236,227,0.2);
          cursor: pointer;
          padding: 4px 6px;
          font-size: 14px;
          line-height: 1;
          transition: color 0.2s;
          opacity: 0;
          border-radius: 3px;
        }

        .te-note-item:hover .te-delete-btn { opacity: 1; }
        .te-delete-btn:hover { color: #ff6b6b; background: rgba(255,107,107,0.1); }

        .te-empty-list {
          padding: 20px 12px;
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          color: rgba(240,236,227,0.2);
          letter-spacing: 0.08em;
          text-align: center;
        }

        /* ── EDITOR PANE ──────────────────────────────── */
        .te-editor-pane {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          position: relative;
        }

        /* subtle background accent */
        .te-editor-pane::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 50% 40% at 80% 10%, rgba(245,200,66,0.03) 0%, transparent 70%),
            radial-gradient(ellipse 30% 50% at 10% 90%, rgba(255,100,60,0.02) 0%, transparent 70%);
          pointer-events: none;
          z-index: 0;
        }

        .te-title-bar {
          padding: 32px 60px 0;
          position: relative;
          z-index: 1;
          flex-shrink: 0;
        }

        .te-title-input {
          width: 100%;
          background: none;
          border: none;
          outline: none;
          font-family: 'Syne', sans-serif;
          font-size: 28px;
          font-weight: 800;
          color: #f0ece3;
          letter-spacing: -0.02em;
          caret-color: #f5c842;
          padding: 0;
        }

        .te-title-input::placeholder { color: rgba(240,236,227,0.15); }

        .te-title-divider {
          height: 1px;
          background: linear-gradient(90deg, rgba(245,200,66,0.3), rgba(255,255,255,0.04), transparent);
          margin: 16px 60px 0;
          position: relative;
          z-index: 1;
        }

        .te-content-area {
          flex: 1;
          position: relative;
          z-index: 1;
          padding: 24px 60px 0;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .te-textarea {
          flex: 1;
          width: 100%;
          background: none;
          border: none;
          outline: none;
          resize: none;
          font-family: 'Inter', sans-serif;
          font-size: 15px;
          font-weight: 300;
          line-height: 1.8;
          color: rgba(240,236,227,0.82);
          caret-color: #f5c842;
          padding: 0;
          overflow-y: auto;
        }

        .te-textarea::placeholder { color: rgba(240,236,227,0.12); }

        .te-textarea::-webkit-scrollbar { width: 4px; }
        .te-textarea::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 99px; }

        /* ── STATUS BAR ───────────────────────────────── */
        .te-statusbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 60px;
          border-top: 1px solid rgba(255,255,255,0.05);
          background: rgba(10,10,10,0.6);
          flex-shrink: 0;
          position: relative;
          z-index: 1;
        }

        .te-stats {
          display: flex;
          gap: 20px;
        }

        .te-stat-pill {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          color: rgba(240,236,227,0.25);
          letter-spacing: 0.08em;
        }

        .te-stat-pill span {
          color: rgba(240,236,227,0.5);
          font-weight: 400;
        }

        /* ── NO NOTE SELECTED ─────────────────────────── */
        .te-no-note {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
          position: relative;
          z-index: 1;
        }

        .te-no-note-icon {
          font-size: 48px;
          opacity: 0.15;
        }

        .te-no-note-text {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: rgba(240,236,227,0.2);
        }

        .te-no-note-btn {
          background: #f5c842;
          color: #0a0a0a;
          border: none;
          padding: 12px 24px;
          font-family: 'Syne', sans-serif;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.2s;
        }

        .te-no-note-btn:hover { background: #f0ece3; }

        /* ── LOADER ───────────────────────────────────── */
        .te-loader {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(240,236,227,0.2);
        }
      `}</style>

      {/* ── NAV ──────────────────────────────────────────────────── */}
      <nav className="te-nav">
        <div className="te-nav-left">
          <button
            className="te-toggle-btn"
            id="sidebar-toggle"
            onClick={() => setSidebarOpen((o) => !o)}
            title="Toggle sidebar"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="1" y="3" width="14" height="1.5" rx="0.75" fill="currentColor" />
              <rect x="1" y="7.25" width="14" height="1.5" rx="0.75" fill="currentColor" />
              <rect x="1" y="11.5" width="14" height="1.5" rx="0.75" fill="currentColor" />
            </svg>
          </button>
          <span className="te-brand" onClick={() => navigate('/dashboard')}>
            <span className="te-brand-dot" />
            VI Notes
          </span>
        </div>

        <div className="te-nav-right">
          <span
            className={`te-save-indicator ${
              saveStatus === 'saved' ? 'saved' : saveStatus === 'saving' ? 'saving' : 'hidden'
            }`}
          >
            {saveStatus === 'saving' ? '● Saving…' : saveStatus === 'saved' ? '✓ Saved' : ''}
          </span>
          <button className="te-back-btn" id="back-to-dashboard" onClick={() => navigate('/dashboard')}>
            ← Dashboard
          </button>
          <button className="te-logout-btn" id="editor-logout" onClick={logout}>
            Sign out
          </button>
        </div>
      </nav>

      {/* ── BODY ─────────────────────────────────────────────────── */}
      <div className="te-body">

        {/* Sidebar */}
        <aside className={`te-sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
          <div className="te-sidebar-header">
            <div className="te-sidebar-title">Notes</div>
            <button className="te-new-btn" id="new-note-btn" onClick={createNote}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              New note
            </button>
          </div>
          <div className="te-notes-list" id="notes-list">
            {loading ? (
              <div className="te-empty-list">Loading…</div>
            ) : notes.length === 0 ? (
              <div className="te-empty-list">No notes yet</div>
            ) : (
              notes.map((note) => (
                <div
                  key={note._id}
                  className={`te-note-item ${activeId === note._id ? 'active' : ''}`}
                  onClick={() => openNote(note)}
                  id={`note-item-${note._id}`}
                >
                  <div className="te-note-item-title">
                    {note.title || 'Untitled'}
                  </div>
                  <div className="te-note-item-date">{formatDate(note.updatedAt)}</div>
                  <button
                    className="te-delete-btn"
                    id={`delete-note-${note._id}`}
                    onClick={(e) => deleteNote(note._id, e)}
                    title="Delete note"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Editor pane */}
        <div className="te-editor-pane">
          {loading ? (
            <div className="te-loader">Loading notes…</div>
          ) : !activeId ? (
            <div className="te-no-note">
              <div className="te-no-note-icon">📄</div>
              <p className="te-no-note-text">No note selected</p>
              <button className="te-no-note-btn" onClick={createNote} id="create-first-note">
                Create your first note
              </button>
            </div>
          ) : (
            <>
              <div className="te-title-bar">
                <input
                  id="note-title-input"
                  className="te-title-input"
                  type="text"
                  value={title}
                  onChange={handleTitleChange}
                  placeholder="Untitled"
                  maxLength={200}
                />
              </div>

              <div className="te-title-divider" />

              <div className="te-content-area">
                <textarea
                  id="note-content-textarea"
                  ref={textareaRef}
                  className="te-textarea"
                  value={content}
                  onChange={handleContentChange}
                  placeholder="Start writing…"
                />
              </div>

              <div className="te-statusbar">
                <div className="te-stats">
                  <span className="te-stat-pill">Words&nbsp;<span>{wordCount}</span></span>
                  <span className="te-stat-pill">Chars&nbsp;<span>{charCount}</span></span>
                </div>
                <span className="te-stat-pill">
                  Last edited&nbsp;<span>{formatDate(notes.find(n => n._id === activeId)?.updatedAt || new Date())}</span>
                </span>
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
