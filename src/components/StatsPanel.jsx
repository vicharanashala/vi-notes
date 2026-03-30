function StatsPanel({ wordCount, charCount, pasteCount, pastedChars }) {
  return (
    <div className="stats-grid">
      <div className="stat-card">
        <h3>Total Words</h3>
        <p>{wordCount}</p>
      </div>

      <div className="stat-card">
        <h3>Total Characters</h3>
        <p>{charCount}</p>
      </div>

      <div className="stat-card">
        <h3>Paste Frequency</h3>
        <p>{pasteCount}</p>
      </div>

      <div className="stat-card">
        <h3>Pasted Characters</h3>
        <p>{pastedChars}</p>
      </div>
    </div>
  );
}

export default StatsPanel;