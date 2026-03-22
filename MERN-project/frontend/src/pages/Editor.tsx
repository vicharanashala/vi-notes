import { useState, useEffect } from "react";
import { saveNote } from "../services/api";
import { Link, useLocation, useNavigate } from "react-router-dom";

const Editor = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [fileName, setFileName] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    if (location.state) {
      setFileName(location.state.fileName);
      setContent(location.state.content);
    }
  }, [location.state]);

  const handleSave = async () => {
    await saveNote({ fileName, content });
    alert("Saved successfully");

    setFileName("");
    setContent("");

    navigate("/", { replace: true });
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Welcome to vi notes!!!</h1>
      <p>You can type your notes below and save it for later edit or view</p>

      <label>File name</label>
      <input
        placeholder="Enter file name"
        value={fileName}
        onChange={(e) => setFileName(e.target.value)}
        disabled={!!location.state}
      />

      <Link to="/saved" style={{ marginLeft: "10px" }}>
        Saved files
      </Link>

      <br /><br />

      <textarea
        rows={10}
        cols={50}
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      <br /><br />

      <button onClick={handleSave}>Save</button>
    </div>
  );
};

export default Editor;