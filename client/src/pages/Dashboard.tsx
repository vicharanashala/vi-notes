import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useAuth } from "../hooks/useAuth";

export default function Dashboard() {
  const { user } = useAuthStore();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="dashboard">
      {/* ── Navbar ── */}
      <nav className="dashboard-nav">
        <div className="nav-logo">
          <div className="nav-logo-mark">VI</div>
          <span className="nav-logo-name">Vi-Notes</span>
        </div>
        <div className="nav-user">
          <span className="nav-user-name">{user?.email}</span>
          <button className="btn-ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </nav>

      {/* ── Body ── */}
      <div className="dashboard-body">
        <h1 className="dashboard-greeting">
          Hey, <span>{firstName}</span> 👋
        </h1>
        <p className="dashboard-sub">
          Your authorship verification dashboard — writing sessions and reports
          will appear here.
        </p>

        {/* Stats */}
        <div className="stat-grid">
          {[
            { label: "Sessions", value: "0" },
            { label: "Reports", value: "0" },
            { label: "Avg. score", value: "—", accent: false },
            { label: "Verified docs", value: "0" },
          ].map((s) => (
            <div className="stat-card" key={s.label}>
              <div className="stat-label">{s.label}</div>
              <div className={`stat-value${s.accent ? " accent" : ""}`}>
                {s.value}
              </div>
            </div>
          ))}
        </div>

        {/* New note button */}
        <button
          className="btn-primary"
          onClick={() => navigate("/editor")}
          style={{
            width: "auto",
            padding: "10px 24px",
            marginBottom: "1.5rem",
          }}
        >
          + New note
        </button>

        {/* Empty state */}
        <div className="empty-state">
          <div className="empty-icon">✍️</div>
          <div className="empty-title">No writing sessions yet</div>
          <p className="empty-desc">
            Start a monitored writing session to generate your first
            authenticity report.
            <br />
            The editor and session capture engine are coming in Phase 3.
          </p>
        </div>

        {/* Account info card */}
        <div
          style={{
            marginTop: "2rem",
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            borderRadius: "12px",
            padding: "1.25rem 1.5rem",
          }}
        >
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "11px",
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              marginBottom: "12px",
            }}
          >
            Account details
          </div>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "10px" }}
          >
            {[
              { label: "Name", value: user?.name },
              { label: "Email", value: user?.email },
              { label: "Role", value: user?.role },
              {
                label: "Member since",
                value: user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  : "—",
              },
            ].map((row) => (
              <div
                key={row.label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "13px",
                  borderBottom: "1px solid var(--border)",
                  paddingBottom: "10px",
                }}
              >
                <span
                  style={{
                    color: "var(--text-muted)",
                    fontFamily: "var(--font-mono)",
                    fontSize: "12px",
                  }}
                >
                  {row.label}
                </span>
                <span style={{ color: "var(--text-primary)" }}>
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
