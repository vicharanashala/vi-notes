import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useKeystrokeTracker from '../../hooks/useKeystrokeTracker';
import { sessionAPI } from '../../api';
import AnalyticsSidebar from './AnalyticsSidebar';
import './EditorPage.css';

const generateSessionId = () =>
  'VS-' + Math.random().toString(36).substr(2, 8).toUpperCase();

const EditorPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { sessionId: urlSessionId } = useParams();
  const { start, recordKey, getSnapshot, getLiveStats } = useKeystrokeTracker();

  const [sessionId] = useState(urlSessionId || generateSessionId);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [loadingSession, setLoadingSession] = useState(!!urlSessionId);
  const [stats, setStats] = useState({
    totalKeystrokes: 0,
    deletions: 0,
    bursts: 0,
    avgPause: null,
    authenticityScore: null,
    recentGaps: [],
  });
  const [events, setEvents] = useState([]);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState('');

  const statsIntervalRef = useRef(null);
  const eventCountRef = useRef(0);

  const addEvent = useCallback((msg, type) => {
    var t = type || 'green';
    var time = new Date().toLocaleTimeString('en-GB', { hour12: false });
    setEvents(function (prev) {
      return [
        { id: ++eventCountRef.current, msg: msg, type: t, time: time },
        ...prev.slice(0, 7),
      ];
    });
  }, []);

  // Load existing session if URL has a sessionId
  useEffect(() => {
    if (!urlSessionId) {
      start();
      addEvent('New session started', 'green');
      return;
    }
    const loadSession = async () => {
      try {
        const { data } = await sessionAPI.getOne(urlSessionId);
        const s = data.session;
        setTitle(s.title || '');
        setContent(s.content || '');
        const words = (s.content || '').trim().split(/\s+/).filter(Boolean);
        setWordCount(s.content && s.content.trim() ? words.length : 0);
        if (s.savedAt) {
          const t = new Date(s.savedAt).toLocaleTimeString('en-GB', { hour12: false });
          setSavedAt(t);
        }
        // Restore saved metrics into the stats panel
        const m = s.metrics || {};
        setStats({
          totalKeystrokes: s.totalKeystrokes || 0,
          deletions: s.deletions || 0,
          bursts: s.bursts || 0,
          avgPause: m.avgPause || null,
          authenticityScore: m.authenticityScore || null,
          recentGaps: [],
        });
        addEvent('Session loaded', 'green');
        addEvent('Stats restored from save', 'green');
      } catch (err) {
        addEvent('Failed to load session', 'red');
      } finally {
        setLoadingSession(false);
        start();
      }
    };
    loadSession();
  }, [urlSessionId, start, addEvent]);

  // Track whether user has started typing in this session
  const hasTypedRef = useRef(false);

  // Poll live stats every 400ms — only update once user starts typing
  useEffect(() => {
    statsIntervalRef.current = setInterval(function () {
      if (hasTypedRef.current) {
        setStats(getLiveStats());
      }
    }, 400);
    return function () {
      clearInterval(statsIntervalRef.current);
    };
  }, [getLiveStats]);

  const handleKeyDown = useCallback(function (e) {
    hasTypedRef.current = true;
    recordKey(e.key);
    var isDel = e.key === 'Backspace' || e.key === 'Delete';
    if (isDel) {
      var snap = getSnapshot();
      if (snap.deletions > 0 && snap.deletions % 10 === 0) {
        addEvent('Deletion spike detected', 'amber');
      }
    }
  }, [recordKey, getSnapshot, addEvent]);

  const handleChange = useCallback(function (e) {
    var val = e.target.value;
    setContent(val);
    var words = val.trim().split(/\s+/).filter(Boolean);
    setWordCount(val.trim() ? words.length : 0);
  }, []);

  const handlePaste = useCallback(function (e) {
    var pastedText = '';
    if (e.clipboardData && e.clipboardData.getData) {
      pastedText = e.clipboardData.getData('text') || '';
    }
    var chars = pastedText.length;
    var words = pastedText.trim() ? pastedText.trim().split(/\s+/).filter(Boolean).length : 0;
    if (chars === 0) {
      addEvent('Paste detected (empty)', 'amber');
    } else {
      addEvent('Pasted ' + words + ' words (' + chars + ' chars)', 'amber');
    }
  }, [addEvent]);

  const handleFocus = useCallback(function () {
    addEvent('Editor focused', 'green');
  }, [addEvent]);

  const handleSave = async () => {
    setSaving(true);
    try {
      var snap = getSnapshot();
      await sessionAPI.save({
        sessionId: sessionId,
        title: title || 'Untitled document',
        content: content,
        keystrokes: snap.keystrokes,
        totalKeystrokes: snap.totalKeystrokes,
        deletions: snap.deletions,
        bursts: snap.bursts,
        pauses: snap.pauses,
        startedAt: snap.startedAt,
        duration: snap.duration,
        wordCount: wordCount,
      });
      var t = new Date().toLocaleTimeString('en-GB', { hour12: false });
      setSavedAt(t);
      addEvent('Session saved', 'green');
    } catch (err) {
      addEvent('Save failed', 'red');
      console.error('Save error:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  if (loadingSession) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', background: 'var(--navy)',
        fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--muted)'
      }}>
        Loading session...
      </div>
    );
  }

  return (
    <div className="editor-page">

      {/* Top bar */}
      <header className="editor-topbar">
        <div className="editor-topbar-left">
          <button className="editor-back-btn" onClick={handleBackToDashboard}>
            ← Dashboard
          </button>
          <div className="editor-logo">Vi-<em>Notes</em></div>
          <div className="editor-session-badge">{sessionId}</div>
        </div>
        <div className="editor-topbar-right">
          <span className="editor-user-chip">{user && user.email}</span>
          <button className="editor-logout-btn" onClick={handleLogout}>Sign out</button>
        </div>
      </header>

      {/* Body */}
      <div className="editor-body">

        {/* Writing pane */}
        <main className="editor-pane">
          <div className="editor-meta">
            <input
              className="editor-title-input"
              type="text"
              placeholder="Untitled document"
              value={title}
              onChange={function (e) { setTitle(e.target.value); }}
              maxLength={120}
            />
            <span className="editor-word-count">
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>
          </div>
          <textarea
            className="editor-textarea"
            placeholder="Start writing here. Your keystrokes are being monitored for authenticity signals..."
            value={content}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onFocus={handleFocus}
            spellCheck={true}
            autoFocus
          />
        </main>

        {/* Sidebar */}
        <AnalyticsSidebar
          stats={stats}
          events={events}
          onSave={handleSave}
          saving={saving}
          savedAt={savedAt}
        />
      </div>
    </div>
  );
};

export default EditorPage;