function PasteHistory({ pasteHistory }) {
  return (
    <div className="history-section">
      <h2>Paste History</h2>

      {pasteHistory.length === 0 ? (
        <p className="empty-history">No paste activity yet.</p>
      ) : (
        <ul>
          {pasteHistory.map((item, index) => (
            <li key={index}>
              Pasted <strong>{item.textLength}</strong> characters on{" "}
              <strong>{item.time}</strong>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default PasteHistory;