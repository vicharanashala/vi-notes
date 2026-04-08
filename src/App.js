import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
const TOKEN_STORAGE_KEY = "vi-notes-token";
const now = () => performance.now();
export default function App() {
    const [text, setText] = useState("");
    const [events, setEvents] = useState([]);
    const [sessionStart, setSessionStart] = useState(null);
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [authMode, setAuthMode] = useState("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [authLoading, setAuthLoading] = useState(false);
    const [authError, setAuthError] = useState(null);
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const quickStats = useMemo(() => {
        const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
        const keyEvents = events.filter((event) => event.type === "keydown").length;
        const deleteEvents = events.filter((event) => event.type === "delete").length;
        const pasteEvents = events.filter((event) => event.type === "paste").length;
        return { wordCount, keyEvents, deleteEvents, pasteEvents };
    }, [text, events]);
    const anomalyHints = useMemo(() => {
        const hints = [];
        if (quickStats.pasteEvents > 0) {
            hints.push("Large paste operations reduce authenticity confidence.");
        }
        if (quickStats.wordCount > 120 && quickStats.deleteEvents < 2) {
            hints.push("Very low correction rate for long writing can be suspicious.");
        }
        if (quickStats.wordCount > 0 && quickStats.keyEvents < quickStats.wordCount * 2) {
            hints.push("Text volume and keyboard activity look weakly correlated.");
        }
        return hints;
    }, [quickStats.deleteEvents, quickStats.keyEvents, quickStats.pasteEvents, quickStats.wordCount]);
    useEffect(() => {
        const storedToken = window.localStorage.getItem(TOKEN_STORAGE_KEY);
        if (!storedToken) {
            return;
        }
        window.viNotes
            .getCurrentUser(storedToken)
            .then((result) => {
            setToken(storedToken);
            setUser(result.user);
            setAuthError(null);
        })
            .catch(() => {
            window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        });
    }, []);
    const recordEvent = (event) => {
        const timestamp = now();
        setSessionStart((current) => current ?? timestamp);
        setEvents((current) => [...current, { ...event, t: timestamp }]);
    };
    const handleKeyDown = (event) => {
        const isDelete = event.key === "Backspace" || event.key === "Delete";
        if (isDelete) {
            recordEvent({ type: "delete", key: event.key, length: text.length });
            return;
        }
        recordEvent({ type: "keydown", key: event.key, length: text.length });
    };
    const handlePaste = (event) => {
        const pasted = event.clipboardData.getData("text");
        recordEvent({ type: "paste", length: pasted.length });
    };
    const handleChange = (event) => {
        setText(event.target.value);
        setReport(null);
        setError(null);
    };
    const resetSession = () => {
        setText("");
        setEvents([]);
        setSessionStart(null);
        setReport(null);
        setError(null);
    };
    const handleAuthSubmit = async (event) => {
        event.preventDefault();
        setAuthLoading(true);
        setAuthError(null);
        try {
            const action = authMode === "register" ? window.viNotes.register : window.viNotes.login;
            const result = await action({
                email,
                password
            });
            window.localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
            setToken(result.token);
            setUser(result.user);
            setPassword("");
        }
        catch (err) {
            const message = err instanceof Error ? err.message : "Authentication failed";
            setAuthError(message);
        }
        finally {
            setAuthLoading(false);
        }
    };
    const logout = () => {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken(null);
        setUser(null);
        setReport(null);
        setError(null);
        setPassword("");
    };
    const analyzeAndSave = async () => {
        if (!token) {
            setError("Log in to save this session.");
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const startedAt = sessionStart ?? now();
            const endedAt = now();
            const result = await window.viNotes.saveSession(token, {
                text,
                events,
                startedAt,
                endedAt
            });
            setReport(result.session.report);
        }
        catch (err) {
            const message = err instanceof Error ? err.message : "Unknown analysis error";
            setError(message);
        }
        finally {
            setLoading(false);
        }
    };
    if (!user) {
        return (_jsx("div", { className: "page-shell auth-shell", children: _jsxs("section", { className: "panel auth-screen", children: [_jsx("p", { className: "eyebrow", children: "Vi-Notes Authenticity Studio" }), _jsx("h1", { children: authMode === "register" ? "Create your account." : "Welcome back." }), _jsx("p", { className: "subtitle", children: "Sign in first, then enter the writing studio. Each saved writing session will still be linked to your account behind the scenes." }), _jsxs("form", { className: "auth-card-form", onSubmit: handleAuthSubmit, children: [_jsxs("label", { className: "field", children: [_jsx("span", { children: "Email" }), _jsx("input", { type: "email", value: email, onChange: (event) => setEmail(event.target.value), placeholder: "you@example.com", autoComplete: "email" })] }), _jsxs("label", { className: "field", children: [_jsx("span", { children: "Password" }), _jsx("input", { type: "password", value: password, onChange: (event) => setPassword(event.target.value), placeholder: "At least 6 characters", autoComplete: authMode === "register" ? "new-password" : "current-password" })] }), _jsx("button", { className: "solid wide-button", type: "submit", disabled: authLoading, children: authLoading
                                    ? "Please wait..."
                                    : authMode === "register"
                                        ? "Create Account"
                                        : "Log In" }), _jsx("button", { className: "ghost wide-button", type: "button", onClick: () => {
                                    setAuthMode((current) => (current === "register" ? "login" : "register"));
                                    setAuthError(null);
                                }, children: authMode === "register" ? "Already have an account? Log in" : "Need an account? Register" })] }), authError && _jsx("p", { className: "error", children: authError })] }) }));
    }
    return (_jsxs("div", { className: "page-shell", children: [_jsxs("header", { className: "hero hero-bar", children: [_jsxs("div", { children: [_jsx("p", { className: "eyebrow", children: "Vi-Notes Authenticity Studio" }), _jsx("h1", { children: "Prove that writing is truly human." }), _jsx("p", { className: "subtitle", children: "Compose naturally while Vi-Notes captures typing rhythm, correction behavior, and linguistic signatures." })] }), _jsxs("div", { className: "auth-summary", children: [_jsx("strong", { children: user.email }), _jsx("button", { className: "ghost", onClick: logout, children: "Log Out" })] })] }), _jsxs("main", { className: "layout-grid", children: [_jsxs("section", { className: "panel writer-panel", children: [_jsxs("div", { className: "panel-header", children: [_jsx("h2", { children: "Writing Session" }), _jsxs("div", { className: "actions", children: [_jsx("button", { className: "ghost", onClick: resetSession, children: "Reset" }), _jsx("button", { className: "solid", onClick: analyzeAndSave, disabled: loading || text.trim().length < 20, children: loading ? "Saving..." : "Generate & Save Report" })] })] }), _jsx("textarea", { className: "writer", value: text, onKeyDown: handleKeyDown, onPaste: handlePaste, onChange: handleChange, placeholder: "Start writing freely. Vi-Notes silently captures your typing signature..." }), _jsxs("div", { className: "stats-row", children: [_jsxs("div", { children: [_jsx("span", { children: "Words" }), _jsx("strong", { children: quickStats.wordCount })] }), _jsxs("div", { children: [_jsx("span", { children: "Key Events" }), _jsx("strong", { children: quickStats.keyEvents })] }), _jsxs("div", { children: [_jsx("span", { children: "Corrections" }), _jsx("strong", { children: quickStats.deleteEvents })] }), _jsxs("div", { children: [_jsx("span", { children: "Pastes" }), _jsx("strong", { children: quickStats.pasteEvents })] })] })] }), _jsxs("section", { className: "panel report-panel", children: [_jsx("h2", { children: "Live Integrity Signals" }), anomalyHints.length === 0 ? (_jsx("p", { className: "safe", children: "No suspicious activity detected in this session so far." })) : (_jsx("ul", { className: "hints", children: anomalyHints.map((hint) => (_jsx("li", { children: hint }, hint))) })), _jsx("h2", { children: "Authenticity Report" }), error && _jsx("p", { className: "error", children: error }), !report && !error && _jsx("p", { className: "muted", children: "Generate a report after writing at least 20 characters." }), report && (_jsxs("article", { className: "report-card", children: [_jsxs("div", { className: "score-wrap", children: [_jsx("div", { className: "score-ring", children: _jsx("span", { children: report.authenticityScore }) }), _jsxs("div", { children: [_jsx("p", { className: "label", children: "Confidence Band" }), _jsx("h3", { children: report.confidenceBand })] })] }), _jsxs("div", { className: "evidence-grid", children: [_jsxs("p", { children: ["WPM: ", report.evidence.wordsPerMinute] }), _jsxs("p", { children: ["Pauses: ", report.evidence.pauseCount] }), _jsxs("p", { children: ["Corrections: ", report.evidence.correctionCount] }), _jsxs("p", { children: ["Lexical Diversity: ", report.evidence.lexicalDiversity] }), _jsxs("p", { children: ["Sentence Variance: ", report.evidence.sentenceLengthVariance] }), _jsxs("p", { children: ["Rhythm Variance: ", report.evidence.rhythmVariance] })] }), report.suspiciousPatterns.length > 0 && (_jsx("ul", { className: "flags", children: report.suspiciousPatterns.map((pattern) => (_jsx("li", { children: pattern }, pattern))) }))] }))] })] })] }));
}
