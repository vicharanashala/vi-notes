import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useKeyTracking, useTypingMetrics } from '../hooks/useTracking';
import Editor from '../components/Editor';
import TypingStatsPanel from '../components/TypingStatsPanel';
import apiService from '../services/api';
import { SessionData, KeystrokeEvent } from '../../../shared/types';
import '../styles/editor-page.css';

export const EditorPage: React.FC = () => {
  const navigate = useNavigate();

  // State
  const [content, setContent] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elapsedTime] = useState(0);
  const hasTypingStats = Boolean(sessionData?.typingStats);

  /**
   * 🚀 Start session ONLY when user starts typing
   */
  const handleContentChange = async (value: string) => {
    setContent(value);

    if (!sessionData && value.trim().length > 0) {
      try {
        setIsSaving(true);
        const session = await apiService.startSession();
        setSessionData(session);
        setIsRecording(true);
      } catch (err) {
        console.error('Failed to start session', err);
        setError('Failed to start session');
      } finally {
        setIsSaving(false);
      }
    }
  };

  /**
   * Keystroke tracking
   */
  const trackingOptions = {
    enabled: isRecording,
    onKeystrokesCollected: handleKeystrokesCollected,
    batchSize: 20,
  };

  const {
    keystrokes,
    pasteDetected,
    clearKeystrokes,
    clearPasteDetection,
  } = useKeyTracking(trackingOptions);

  /**
   * Typing metrics
   */
  const { wordCount } = useTypingMetrics(content, isRecording);

  /**
   * Handle keystroke batches
   */
  async function handleKeystrokesCollected(
    keystrokesBatch: KeystrokeEvent[]
  ) {
    if (!sessionData || keystrokesBatch.length === 0) return;

    try {
      const updated = await apiService.submitKeystrokes({
        sessionId: sessionData.sessionId,
        keystrokes: keystrokesBatch,
        currentContent: content,
        pasteEvent: pasteDetected
          ? { textLength: 10, position: content.length }
          : undefined,
      });

      setSessionData(updated);
      clearKeystrokes();

      if (pasteDetected) clearPasteDetection();
    } catch (error) {
      console.error('Failed to submit keystrokes:', error);
    }
  }

  /**
   * Finish session
   */
  const handleFinishSession = async () => {
    if (!sessionData || content.trim().length === 0) {
      alert('Nothing to save!');
      return;
    }

    try {
      setIsSaving(true);

      // Submit remaining keystrokes
      if (keystrokes.length > 0) {
        await apiService.submitKeystrokes({
          sessionId: sessionData.sessionId,
          keystrokes,
          currentContent: content,
        });
      }

      // End session
      const result = await apiService.endSession(
        sessionData.sessionId,
        content
      );

      navigate(`/report/${sessionData.sessionId}`, { state: { result } });
    } catch (error) {
      console.error(error);
      setError('Failed to finish session');
    } finally {
      setIsSaving(false);
      setIsRecording(false);
    }
  };

  return (
    <div className="editor-page">
      <header className="editor-header">
        <div className="header-left">
          <button className="btn-icon" onClick={() => navigate('/dashboard')}>
            ← Back
          </button>
          <h2>Writing Session</h2>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleFinishSession}
          disabled={isSaving || !isRecording}
        >
          {isSaving ? '⏳ Finishing...' : '✓ Finish'}
        </button>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <div className="editor-layout">
        <div className="editor-main">
          {!isRecording && (
            <p className="editor-hint">
              ✏️ Start typing to begin session...
            </p>
          )}

          <Editor
            content={content}
            onChange={handleContentChange}
            isRecording={isRecording}
            placeholder="Start typing your text here. All keystrokes are being tracked..."
          />
        </div>

        {hasTypingStats && (
          <aside className="editor-sidebar">
            <TypingStatsPanel
              stats={sessionData?.typingStats || {}}
              elapsedTime={elapsedTime}
              wordCount={wordCount}
              isRecording={isRecording}
            />
          </aside>
        )}
      </div>
    </div>
  );
};

export default EditorPage;