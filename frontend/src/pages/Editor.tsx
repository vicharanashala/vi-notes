import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { useKeystrokeCapture } from '../hooks/useKeystrokeCapture';
import { usePasteDetection } from '../hooks/usePasteDetection';
import { useSessionTimer } from '../hooks/useSessionTimer';
import client from '../api/client';

const AUTOSAVE_INTERVAL = 15000;

const Chip = ({ icon, label, value, accent }: { icon: string; label: string; value: string | number; accent?: string }) => (
  <div style={{
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '5px 12px', borderRadius: 'var(--r-full)',
    background: 'var(--raised)', border: '1px solid var(--border-faint)',
    fontSize: '0.72rem', fontFamily: 'var(--font-mono)',
  }}>
    <span style={{ color: 'var(--ink-3)' }}>{icon}</span>
    <span style={{ color: 'var(--ink-3)' }}>{label}</span>
    <span style={{ color: accent || 'var(--teal)', fontWeight: 500 }}>{value}</span>
  </div>
);

export const Editor = () => {
  const navigate = useNavigate();
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [analysing, setAnalysing] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [pasteFlash, setPasteFlash] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState<'ok' | 'err'>('ok');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const sessionCreated = useRef(false);

  const { handleKeyDown, handleKeyUp, getEvents, reset: resetKeys } = useKeystrokeCapture();
  const { handlePaste, getPasteEvents, reset: resetPastes } = usePasteDetection();
  const timer = useSessionTimer();

  const timerRef = useRef(timer);
  useEffect(() => { timerRef.current = timer; }, [timer]);

  const ensureSession = useCallback(async () => {
    if (sessionCreated.current) return;
    sessionCreated.current = true;
    try {
      const { data } = await client.post('/sessions', { title: title || 'Untitled Session' });
      setSessionId(data.session._id);
      timerRef.current.start();
    } catch { sessionCreated.current = false; }
  }, [title]); // timer removed from deps - accessed via stable ref instead

  useEffect(() => {
    setWordCount(content.trim() ? content.trim().split(/\s+/).filter(Boolean).length : 0);
  }, [content]);

  const showStatus = (msg: string, type: 'ok' | 'err' = 'ok') => {
    setStatusMsg(msg);
    setStatusType(type);
    setTimeout(() => setStatusMsg(''), 2200);
  };

  const save = useCallback(async (final = false) => {
    if (!sessionId || !content.trim()) return;
    setSaving(true);
    try {
      await client.put(`/sessions/${sessionId}`, {
        content,
        keystrokeEvents: getEvents(),
        pasteEvents: getPasteEvents(),
        title: title || 'Untitled Session',
      });
      if (final) {
        await client.patch(`/sessions/${sessionId}/complete`);
      }
      showStatus(final ? '✓ Session saved' : '✓ Autosaved');
    } catch {
      showStatus('Save failed', 'err');
    } finally { setSaving(false); }
  }, [sessionId, content, title, getEvents, getPasteEvents]);

  useEffect(() => {
    if (!sessionId) return;
    const id = setInterval(() => save(), AUTOSAVE_INTERVAL);
    return () => clearInterval(id);
  }, [sessionId, save]);

  const handleChange = async (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    await ensureSession();
    setContent(e.target.value);
  };

  const handlePasteWrapper = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    handlePaste(e);
    setPasteFlash(true);
    setTimeout(() => setPasteFlash(false), 1400);
  };

  const handleAnalyse = async () => {
    if (!sessionId || wordCount < 20) return;
    setAnalysing(true);
    try {
      await save();
      await client.post(`/analysis/sessions/${sessionId}/analyse`);
      navigate(`/report/${sessionId}`);
    } catch (err: any) {
      showStatus(err.response?.data?.message || 'Analysis failed', 'err');
    } finally { setAnalysing(false); }
  };

  const handleFinish = async () => {
    if (!sessionId) return;
    timer.pause();
    await save(true);
    navigate(`/report/${sessionId}`);
  };

  const pasteCount = getPasteEvents().length;
  const keystrokeCount = getEvents().filter(e => e.eventType === 'keydown').length;
  const isRecording = !!sessionId;
  const canAnalyse = !analysing && wordCount >= 20 && !!sessionId;

  return (
    <div className="page" style={{ paddingTop: 56, background: 'var(--void)' }}>
      <Navbar />

      <div style={{
        maxWidth: 900, margin: '0 auto',
        padding: '28px 2rem',
        display: 'flex', flexDirection: 'column',
        minHeight: 'calc(100vh - 56px)',
        gap: 12,
      }}>

        {/* Title + Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Untitled session…"
            style={{
              flex: 1, minWidth: 200,
              background: 'transparent', border: 'none', outline: 'none',
              fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink, #eeeef5)',
              letterSpacing: '-0.02em', fontFamily: 'var(--font-ui, "Space Grotesk", sans-serif)',
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {statusMsg && (
              <span style={{
                fontSize: '0.72rem', fontFamily: 'var(--font-mono)',
                color: statusType === 'ok' ? 'var(--emerald)' : 'var(--rose)',
                animation: 'fadeIn 0.3s ease',
              }}>{statusMsg}</span>
            )}
            {saving && (
              <div style={{
                width: 14, height: 14,
                border: '2px solid var(--border-soft)',
                borderTopColor: 'var(--teal)',
                borderRadius: '50%', animation: 'spin 0.7s linear infinite',
              }} />
            )}
            {sessionId && (
              <button onClick={() => save()} style={{
                padding: '7px 16px', borderRadius: 'var(--r-sm)',
                border: '1px solid var(--border-soft)',
                color: 'var(--ink-2)', fontSize: '0.78rem', fontWeight: 500,
                transition: 'all 0.15s',
              }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-mid)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-soft)'; }}
              >Save</button>
            )}
            <button
              onClick={handleAnalyse}
              disabled={!canAnalyse}
              style={{
                padding: '8px 22px', borderRadius: 'var(--r-sm)',
                background: canAnalyse ? 'var(--teal)' : 'var(--raised)',
                color: canAnalyse ? '#000' : 'var(--ink-3)',
                fontSize: '0.82rem', fontWeight: 700,
                transition: 'all 0.18s',
                boxShadow: canAnalyse ? '0 0 20px rgba(0,229,195,0.3)' : 'none',
                display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              {analysing ? (
                <>
                  <span style={{ width: 12, height: 12, border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#000', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                  Analysing…
                </>
              ) : '⚡ Analyse'}
            </button>
          </div>
        </div>

        {/* Status bar */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 14px', borderRadius: 'var(--r-md)',
          background: 'var(--surface)', border: '1px solid var(--border-faint)',
          flexWrap: 'wrap',
        }}>
          <Chip icon="⏱" label="time" value={timer.formatted} />
          <Chip icon="📝" label="words" value={wordCount} accent={wordCount >= 20 ? 'var(--emerald)' : 'var(--gold)'} />
          <Chip icon="⌨️" label="keys" value={keystrokeCount} />
          <Chip icon="📋" label="pastes" value={pasteCount} accent={pasteCount > 0 ? 'var(--gold)' : 'var(--teal)'} />

          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
            {!isRecording ? (
              <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--ink-3)' }}>
                start typing to begin recording
              </span>
            ) : (
              <span style={{
                display: 'flex', alignItems: 'center', gap: 5,
                fontSize: '0.7rem', fontFamily: 'var(--font-mono)',
                color: 'var(--teal)', animation: 'fadeIn 0.3s ease',
              }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--teal)', animation: 'pulse-teal 2s infinite', display: 'inline-block' }} />
                recording
              </span>
            )}
          </div>
        </div>

        {/* Paste flash */}
        {pasteFlash && (
          <div style={{
            padding: '10px 16px', borderRadius: 'var(--r-md)',
            background: 'var(--gold-dim)', border: '1px solid rgba(240,165,0,0.35)',
            fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--gold)',
            animation: 'fadeIn 0.2s ease',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span>📋</span>
            <span>Paste event detected and recorded — will be weighted in analysis</span>
          </div>
        )}

        {/* Word count progress */}
        {wordCount < 20 && (
          <div style={{
            padding: '8px 14px', borderRadius: 'var(--r-sm)',
            background: 'var(--raised)', border: '1px solid var(--border-faint)',
            fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--ink-3)',
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <div style={{ flex: 1, height: 2, background: 'var(--float)', borderRadius: 1, overflow: 'hidden' }}>
              <div style={{
                height: '100%', width: `${(wordCount / 20) * 100}%`,
                background: 'var(--teal)', borderRadius: 1, transition: 'width 0.3s ease',
              }} />
            </div>
            <span>{20 - wordCount} more word{20 - wordCount !== 1 ? 's' : ''} to unlock analysis</span>
          </div>
        )}

        {/* Editor textarea */}
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          onPaste={handlePasteWrapper}
          placeholder="Begin writing here. Everything is captured — your pauses, your corrections, your rhythm. That's what proves you wrote it."
          style={{
            flex: 1, minHeight: '58vh', width: '100%',
            padding: '32px 36px',
            background: 'var(--surface)',
            border: `1px solid ${pasteFlash ? 'rgba(240,165,0,0.35)' : 'var(--border-faint)'}`,
            borderRadius: 'var(--r-xl)',
            color: 'var(--ink, #eeeef5)', fontSize: '1.08rem', lineHeight: 1.9,
            fontFamily: 'var(--font-serif, "Playfair Display", serif)',
            resize: 'none', outline: 'none',
            transition: 'border-color 0.2s, box-shadow 0.2s',
            boxShadow: 'inset 0 2px 12px rgba(0,0,0,0.3)',
          }}
          onFocus={e => {
            if (!pasteFlash) {
              e.target.style.borderColor = 'var(--border-soft)';
              e.target.style.boxShadow = 'inset 0 2px 12px rgba(0,0,0,0.3), 0 0 0 1px rgba(0,229,195,0.1)';
            }
          }}
          onBlur={e => {
            if (!pasteFlash) {
              e.target.style.borderColor = 'var(--border-faint)';
              e.target.style.boxShadow = 'inset 0 2px 12px rgba(0,0,0,0.3)';
            }
          }}
        />

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--ink-3)', fontFamily: 'var(--font-mono)', marginRight: 'auto' }}>
            {wordCount} word{wordCount !== 1 ? 's' : ''}
            {wordCount >= 20 && <span style={{ color: 'var(--emerald)', marginLeft: 8 }}>✓ ready to analyse</span>}
          </span>
          <button
            onClick={handleFinish}
            disabled={!sessionId}
            style={{
              padding: '9px 22px', borderRadius: 'var(--r-md)',
              border: '1px solid var(--border-soft)',
              color: sessionId ? 'var(--ink-2)' : 'var(--ink-3)',
              fontSize: '0.82rem', fontWeight: 500,
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { if (sessionId) (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-mid)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-soft)'; }}
          >
            Finish & save →
          </button>
        </div>
      </div>
    </div>
  );
};
