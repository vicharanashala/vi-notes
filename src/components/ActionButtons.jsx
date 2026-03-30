function ActionButtons({ handleClear, handleCopy }) {
  return (
    <div className="button-group">
      <button onClick={handleClear} className="clear-btn">
        Clear
      </button>
      <button onClick={handleCopy} className="copy-btn">
        Copy
      </button>
    </div>
  );
}

export default ActionButtons;