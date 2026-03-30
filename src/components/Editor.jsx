function Editor({ title, setTitle, content, setContent, handlePaste }) {
  return (
    <>
      {/* Title input */}
      <input
        type="text"
        placeholder="Title"
        className="title-input"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />

      {/* Main writing editor */}
      <textarea
        className="editor-box"
        placeholder="Content"
        value={content}
        onChange={(event) => setContent(event.target.value)}
        onPaste={handlePaste}
      />
    </>
  );
}

export default Editor;