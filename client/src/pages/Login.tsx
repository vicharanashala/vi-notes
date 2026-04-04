import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const { login, error, isLoading, setError } = useAuth();
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(form);
  };

  return (
    <div className="auth-layout">
      {/* ── Left decorative panel ── */}
      <div className="auth-panel">
        <div className="panel-logo">
          <div className="panel-logo-mark">VI</div>
          <span className="panel-logo-name">Vi-Notes</span>
        </div>

        <div className="panel-content">
          <h1 className="panel-headline">
            Every writer<br />
            has a unique<br />
            <span>signature.</span>
          </h1>
          <p className="panel-desc">
            Sign in to access your writing sessions, view authenticity reports, and share your verified authorship.
          </p>
        </div>

        {/* Decorative terminal block */}
        <div
          style={{
            background: "rgba(99,241,196,0.04)",
            border: "1px solid rgba(99,241,196,0.12)",
            borderRadius: "10px",
            padding: "16px 20px",
            fontFamily: "var(--font-mono)",
            fontSize: "12px",
            color: "var(--text-muted)",
            lineHeight: 1.8,
          }}
        >
          <span style={{ color: "var(--accent)" }}>→</span> session.start()<br />
          <span style={{ color: "var(--accent)" }}>→</span> behavior.capture( timing )<br />
          <span style={{ color: "var(--accent)" }}>→</span> analysis.run()<br />
          <span style={{ color: "var(--text-secondary)" }}>✓</span>{" "}
          <span style={{ color: "var(--accent)" }}>human_score: 94.7%</span>
        </div>
      </div>

      {/* ── Right form ── */}
      <div className="auth-form-panel">
        <div className="auth-form-container">
          <div className="mobile-logo">
            <div className="panel-logo-mark">VI</div>
            <span className="panel-logo-name">Vi-Notes</span>
          </div>

          <div className="auth-form-header">
            <h2 className="auth-title">Welcome back</h2>
            <p className="auth-subtitle">
              No account yet?{" "}
              <Link to="/register">Create one</Link>
            </p>
          </div>

          <form className="form" onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="form-error" role="alert">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M8 4.5V8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <circle cx="8" cy="11" r="0.75" fill="currentColor" />
                </svg>
                {error}
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="alex@example.com"
                className={`form-input${error ? " error" : ""}`}
                value={form.email}
                onChange={handleChange}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label className="form-label" htmlFor="password">Password</label>
                <span
                  style={{
                    fontSize: "11px",
                    color: "var(--text-muted)",
                    fontFamily: "var(--font-mono)",
                    cursor: "default",
                  }}
                >
                  forgot? (coming soon)
                </span>
              </div>
              <div className="input-wrapper">
                <input
                  id="password"
                  name="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Your password"
                  className={`form-input${error ? " error" : ""}`}
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? "Hide password" : "Show password"}
                >
                  {showPw ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19M1 1l22 22" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={isLoading || !form.email || !form.password}
            >
              {isLoading ? (
                <>
                  <div className="spinner" />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
