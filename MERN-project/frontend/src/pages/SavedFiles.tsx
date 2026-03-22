import { useState } from "react";
import { getNote } from "../services/api";
import { useNavigate } from "react-router-dom";

const SavedFiles = () => {
  const [search, setSearch] = useState("");
  const [note, setNote] = useState<any>(null);
  const navigate = useNavigate();

  const handleSearch = async () => {
    const res = await getNote(search);
    setNote(res.data);
  };

  const handleEdit = () => {
    navigate("/", { state: note });
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Saved Files</h2>

      <input
        placeholder="Search by file name"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <button onClick={handleSearch}>Search</button>

      {note && (
        <div>
          <h3>{note.fileName}</h3>
          <p>{note.content}</p>
          <button onClick={handleEdit}>Edit</button>
        </div>
      )}
    </div>
  );
};

export default SavedFiles;