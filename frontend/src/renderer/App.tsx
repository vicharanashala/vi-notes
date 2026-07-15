import React, { useEffect, useMemo, useState } from "react";
import AuthPanel from "./components/AuthPanel";
import EditorPanel from "./components/EditorPanel";
import SessionsPanel from "./components/SessionsPanel";
import { useAuth } from "./hooks/useAuth";
import { useKeystrokeTiming } from "./hooks/useKeystrokeTiming";
import { usePasteDetection } from "./hooks/usePasteDetection";
import { useSessionLibrary } from "./hooks/useSessionLibrary";
import { useWritingSession } from "./hooks/useWritingSession";
import type { WritingSessionDetail } from "./types/session";
import Alert from "./components/Alert";
import { getSessionReport, trainMlModelApi } from "./services/sessionApi";
import type { TrainingResult } from "./services/sessionApi";
import type { SessionReport } from "./types/report";

const App = () => {
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [activeView, setActiveView] = useState<"editor" | "sessions">("editor");
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [trainingLoading, setTrainingLoading] = useState(false);
  const [trainingMetrics, setTrainingMetrics] = useState<TrainingResult | null>(null);
  const {
    auth,
    authMode,
    email,
    password,
    authError,
    authBusy,
    canSubmit,
    minPasswordLength,
    passwordHint,
    setEmail,
    setPassword,
    submitAuth,
    toggleMode,
    signOut
  } = useAuth();

  const sessionKey = auth.user ? `${auth.user.id}:${activeSessionId ?? "new"}` : null;
  const {
    timingSnapshot,
    handleKeyDown,
    handleKeyUp,
    initializeTiming,
    formatMs
  } = useKeystrokeTiming(sessionKey);
  const {
    pasteSnapshot,
    handlePaste,
    initializePaste
  } = usePasteDetection(sessionKey);

  const wordCount = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      return 0;
    }
    return trimmed.split(/\s+/).length;
  }, [text]);

  const { saveStatus, primeSession, startNewSession } = useWritingSession({
    auth,
    title,
    text,
    wordCount,
    timingSnapshot,
    pasteSnapshot,
    onUnauthorized: signOut
  });

  const {
    sessions,
    selectedSession,
    selectedSessionId,
    loading: sessionsLoading,
    detailLoading,
    error: sessionsError,
    refresh: refreshSessions,
    selectSession,
    clearSelection,
    deleteSession,
    updateSessionLabel
  } = useSessionLibrary(auth.token, signOut);

  const handleDeleteSession = async (id: string) => {
    await deleteSession(id);
  };

  const handleUpdateLabel = async (id: string, label: "human" | "ai" | "unknown") => {
    await updateSessionLabel(id, label);
  };

  const handleTrainModel = async () => {
    if (!auth.token) {
      setAlertMsg("You must be signed in to train the model.");
      return;
    }
    setTrainingLoading(true);
    setAlertMsg("Training AI verification model...");
    try {
      const result = await trainMlModelApi(auth.token);
      setTrainingMetrics(result);
      setAlertMsg(`Model retrained successfully (Version: ${result.version}, Train Acc: ${(result.metrics.trainAccuracy * 100).toFixed(1)}%)`);
    } catch (err: unknown) {
      console.error("Failed to train model", err);
      setAlertMsg(err instanceof Error ? err.message : "Failed to train model.");
    } finally {
      setTrainingLoading(false);
    }
  };

  const [selectedReport, setSelectedReport] = React.useState<SessionReport | null>(null);

  const handleGenerateReport = async (id: string) => {
    if (!auth.token) {
      setAlertMsg("You must be signed in to generate reports.");
      return;
    }
    try {
      setAlertMsg("Generating report...");
      const report = await getSessionReport(auth.token, id);
      setSelectedReport(report);
      if (report.mlPrediction) {
        setAlertMsg(`Report generated (ML confidence: ${report.mlPrediction.authenticityScore}%)`);
      } else {
        setAlertMsg(`Report generated (confidence: ${report.confidence}%)`);
      }
    } catch (err: unknown) {
      // eslint-disable-next-line no-console
      console.error("Failed to generate report", err);
      setAlertMsg("Failed to generate report.");
    }
  };

  const handleCopyReport = async () => {
    if (!selectedReport) {
      return;
    }
    try {
      await navigator.clipboard.writeText(JSON.stringify(selectedReport, null, 2));
      setAlertMsg("Report copied to clipboard.");
    } catch {
      setAlertMsg("Unable to copy report.");
    }
  };

  const handleDownloadReport = () => {
    if (!selectedReport) {
      return;
    }
    const blob = new Blob([JSON.stringify(selectedReport, null, 2)], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `vi-notes-report-${selectedReport.sessionId}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    setAlertMsg("Report downloaded.");
  };

  const handleSelectSession = async (id: string) => {
    setSelectedReport(null);
    await selectSession(id);
  };

  useEffect(() => {
    if (activeView === "sessions" && auth.token) {
      refreshSessions();
    }
  }, [activeView, auth.token, refreshSessions]);

  useEffect(() => {
    if (!auth.user) {
      setActiveView("editor");
      setText("");
      setTitle("");
      setActiveSessionId(null);
    }
  }, [auth.user]);

  const handleOpenSession = (session: WritingSessionDetail) => {
    setSelectedReport(null);
    setText(session.content);
    setTitle(session.title ?? "");
    setActiveSessionId(session.id);
    initializeTiming(
      session.timingSummary.totalKeystrokes,
      session.timingSummary.avgHoldMs,
      session.timingSummary.avgGapMs
    );
    initializePaste(
      session.pasteSummary.totalEvents,
      session.pasteSummary.totalChars
    );
    primeSession(session.id, {
      content: session.content,
      wordCount: session.wordCount,
      timingSummary: session.timingSummary,
      pasteSummary: session.pasteSummary
    });
    setActiveView("editor");
  };

  const handleStartNewSession = () => {
    setSelectedReport(null);
    setText("");
    setTitle("");
    setActiveSessionId(null);
    startNewSession();
    clearSelection();
    setActiveView("editor");
  };

  const saveLabel = useMemo(() => {
    if (!auth.user) {
      return "";
    }
    if (!text.trim()) {
      return "Waiting for input";
    }
    if (saveStatus === "saving") {
      return "Saving...";
    }
    if (saveStatus === "saved") {
      return "Saved";
    }
    if (saveStatus === "error") {
      return "Save failed";
    }
    return "Not saved";
  }, [auth.user, saveStatus, text]);

  const [alertMsg, setAlertMsg] = React.useState<string | null>(null);

  useEffect(() => {
    // Real-time anomaly detection heuristics
    const now = Date.now();
    // 1) Large recent paste (only alert if paste happened recently)
    if (
      pasteSnapshot.lastPasteChars &&
      pasteSnapshot.lastPasteChars >= 100 &&
      pasteSnapshot.lastPasteAt &&
      now - pasteSnapshot.lastPasteAt < 5000
    ) {
      setAlertMsg(`Large paste detected: ${pasteSnapshot.lastPasteChars} characters`);
      return;
    }

    // 2) Text present but no keystrokes recorded
    if (text.trim().length > 0 && timingSnapshot.total === 0 && pasteSnapshot.totalChars === 0) {
      setAlertMsg("Text present but no keystroke data recorded — possible pasted content or import.");
      return;
    }

    // 3) Very fast average gap (possible non-human input)
    if (timingSnapshot.avgGapMs !== null && timingSnapshot.avgGapMs < 20 && timingSnapshot.total > 80) {
      setAlertMsg("Unusually fast typing pattern detected.");
      return;
    }

    // 4) Mismatch between keystrokes and text size (heuristic)
    if (text.length > 200 && timingSnapshot.total < Math.max(50, Math.floor(text.length * 0.25))) {
      setAlertMsg("Mismatch between recorded keystrokes and text size — possible pasted sections.");
      return;
    }

    // Clear alerts when none apply
    setAlertMsg(null);
  }, [pasteSnapshot, timingSnapshot, text]);

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <p className="app__eyebrow">Authentic writing workspace</p>
          <h1>Vi-Notes</h1>
          <p className="app__subtitle">Write freely. We will handle the proof.</p>
        </div>
        <div className="app__controls">
          <div className="app__stats">
            <span>{wordCount} words</span>
            <span className="app__divider" />
            <span className="app__auth-status">
              {auth.user ? `Signed in as ${auth.user.email}` : "Sign in"}
            </span>
          </div>
          {auth.user ? (
            <div className="app__nav">
              <button
                className={`app__nav-button${activeView === "editor" ? " is-active" : ""}`}
                type="button"
                onClick={() => setActiveView("editor")}
              >
                Editor
              </button>
              <button
                className={`app__nav-button${activeView === "sessions" ? " is-active" : ""}`}
                type="button"
                onClick={() => setActiveView("sessions")}
              >
                My Sessions
              </button>
            </div>
          ) : null}
        </div>
      </header>
      <main className="app__main">
        {auth.user ? (
          activeView === "editor" ? (
            <EditorPanel
              title={title}
              onTitleChange={setTitle}
              value={text}
              onChange={setText}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
              onPaste={handlePaste}
            />
          ) : (
            <SessionsPanel
              sessions={sessions}
              selectedSessionId={selectedSessionId}
              selectedSession={selectedSession}
              loading={sessionsLoading}
              detailLoading={detailLoading}
              error={sessionsError}
              onRefresh={refreshSessions}
              onSelect={handleSelectSession}
              onOpen={handleOpenSession}
              onStartNew={handleStartNewSession}
              onDelete={handleDeleteSession}
              onGenerateReport={handleGenerateReport}
              selectedReport={selectedReport}
              onCopyReport={handleCopyReport}
              onDownloadReport={handleDownloadReport}
              onUpdateLabel={handleUpdateLabel}
              onTrainModel={handleTrainModel}
              trainingLoading={trainingLoading}
              trainingMetrics={trainingMetrics}
            />
          )
        ) : (
          <AuthPanel
            authMode={authMode}
            email={email}
            password={password}
            authError={authError}
            authBusy={authBusy}
            canSubmit={canSubmit}
            minPasswordLength={minPasswordLength}
            passwordHint={passwordHint}
            onEmailChange={setEmail}
            onPasswordChange={setPassword}
            onSubmit={submitAuth}
            onToggleMode={toggleMode}
          />
        )}
      </main>
      <div className="app__alerts">
        <Alert message={alertMsg} onDismiss={() => setAlertMsg(null)} />
      </div>
      <footer className="app__footer">
        {auth.user ? (
          <>
            {activeView === "editor" ? (
              <div className="app__metrics">
                <span>Keystrokes: {timingSnapshot.total}</span>
                <span className="app__divider" />
                <span>Avg hold: {formatMs(timingSnapshot.avgHoldMs)}</span>
                <span className="app__divider" />
                <span>Avg gap: {formatMs(timingSnapshot.avgGapMs)}</span>
                <span className="app__divider" />
                <span>Pastes: {pasteSnapshot.totalEvents}</span>
                <span className="app__divider" />
                <span>Paste chars: {pasteSnapshot.totalChars}</span>
                <span className="app__divider" />
                <span className="app__status" data-state={saveStatus}>
                  {saveLabel}
                </span>
              </div>
            ) : (
              <span className="app__hint">Browse saved sessions.</span>
            )}
            <button className="link" type="button" onClick={signOut}>
              Sign out
            </button>
          </>
        ) : (
          <span>Sign in to start a verified writing session.</span>
        )}
      </footer>
    </div>
  );
};

export default App;
