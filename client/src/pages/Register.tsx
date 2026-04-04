import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const getStrength = (pw: string) => {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
};

const strengthLabel = ["", "weak", "fair", "good", "strong"];
const strengthClass = ["", "weak", "fair", "good", "strong"];

export default function Register() {
  const { register, error, isLoading, setError } = useAuth();
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const pwStrength = getStrength(form.password);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await register(form);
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
            Writing is<br />
            <span>unmistakably</span><br />
            human.
          </h1>
          <p className="panel-desc">
            Vi-Notes analyzes the behavioral fingerprint of your writing to verify authentic human authorship.
          </p>
        </div>

        <div className="panel-features">
          {[
            { title: "Keystroke metadata capture", desc: "Timing and rhythm — never raw content" },
            { title: "Behavioral pattern analysis", desc: "Pauses, edits, typing velocity" },
            { title: "Authenticity reports", desc: "Shareable verification with confidence score" },
          ].map((f) => (
            <div className="panel-feature" key={f.title}>
              <div className="feature-dot" />
              <div className="feature-text">
                <strong>{f.title}</strong> — {f.desc}
              </div>
            </div>
          ))}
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
            <h2 className="auth-title">Create account</h2>
            <p className="auth-subtitle">
              Already have one?{" "}
              <Link to="/login">Sign in</Link>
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
              <label className="form-label" htmlFor="name">Full name</label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Alex Rivera"
                className={`form-input${error ? " error" : ""}`}
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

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
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <div className="input-wrapper">
                <input
                  id="password"
                  name="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Min 8 chars, A-z, 0-9"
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
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19M1 1l22 22"/>
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>

              {form.password.length > 0 && (
                <>
                  <div className="strength-bar">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`strength-segment${pwStrength >= i ? ` ${strengthClass[pwStrength]}` : ""}`}
                      />
                    ))}
                  </div>
                  <div className="strength-label">
                    {strengthLabel[pwStrength]} password
                  </div>
                </>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={isLoading || !form.name || !form.email || !form.password}
            >
              {isLoading ? (
                <>
                  <div className="spinner" />
                  Creating account…
                </>
              ) : (
                "Create account"
              )}
            </button>

            <p style={{ fontSize: "11px", color: "var(--text-muted)", textAlign: "center", lineHeight: 1.5 }}>
              By creating an account you agree that only timing metadata is collected — never your actual keystrokes.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
