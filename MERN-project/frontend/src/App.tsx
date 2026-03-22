import { BrowserRouter, Routes, Route } from "react-router-dom";
import Editor from "./pages/Editor";
import SavedFiles from "./pages/SavedFiles";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Editor />} />
        <Route path="/saved" element={<SavedFiles />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;