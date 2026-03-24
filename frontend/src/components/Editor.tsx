import { useState, useRef } from 'react';

interface Keystroke {
  key: string;
  timestamp: number;
  eventType: 'keydown' | 'paste';
}

export default function Editor() {
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const keystrokesRef = useRef<Keystroke[]>([]);
  const hasPastedRef = useRef(false);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    keystrokesRef.current.push({
      key: e.key,
      timestamp: Date.now(),
      eventType: 'keydown'
    });
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    hasPastedRef.current = true;
    keystrokesRef.current.push({
      key: 'PASTE',
      timestamp: Date.now(),
      eventType: 'paste'
    });
  };

  const saveSession = async () => {
    setSaving(true);
    setStatus('Analyzing metadata & saving session...');
    try {
      const res = await fetch('http://localhost:5000/api/session/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          content: text,
          keystrokes: keystrokesRef.current,
          metadata: {
            hasPasted: hasPastedRef.current
          }
        })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save session');
      
      setStatus('Sync complete! Metadata securely logged.');
      keystrokesRef.current = [];
      hasPastedRef.current = false;
      setTimeout(() => setStatus(''), 4000);
    } catch (err: any) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="glass-panel fade-in" style={{ display: 'flex', flexDirection: 'column', width: '100%', flex: 1, padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1.5rem' }}>
        <div>
          <h2 style={{ margin: '0 0 0.3rem 0', color: 'var(--text-primary)', fontWeight: 600, fontSize: '1.4rem' }}>Distraction-Free Workspace</h2>
          <p style={{ color: hasPastedRef.current ? '#ff4d4d' : 'var(--accent-cyan)', fontSize: '0.85rem', margin: 0, fontWeight: 500, transition: 'color 0.3s' }}>
            {hasPastedRef.current ? '⚠️ Paste Anomaly Detected' : '● Live Telemetry Active'}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>{status}</span>
          <button 
            className="btn-primary"
            onClick={saveSession} 
            disabled={saving}
            style={{ padding: '0.6rem 1.5rem', animation: saving ? 'pulseGlow 1.5s infinite' : 'none' }}
          >
            Secure Session
          </button>
        </div>
      </div>
      
      <textarea
        value={text}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        placeholder="Flow state begins here... The machine is observing your keystrokes silently."
        style={{
          flex: 1,
          background: 'transparent',
          color: 'var(--text-primary)',
          fontSize: '1.15rem',
          lineHeight: '1.8',
          border: 'none',
          resize: 'none',
          outline: 'none',
          fontFamily: 'Inter, sans-serif'
        }}
        spellCheck="false"
      />
    </div>
  );
}
