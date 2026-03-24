export default function Header() {
  return (
    <header className="vi-header">
      <div className="vi-logo">
        <div className="vi-logo-mark">Vi</div>
        <div className="vi-logo-text">Vi<span>-</span>Notes</div>
      </div>
      <div className="vi-header-status">
        <div className="vi-status-dot" />
        SESSION ACTIVE
      </div>
    </header>
  );
}