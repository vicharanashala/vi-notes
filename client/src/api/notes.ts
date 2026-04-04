import api from "./axios";

export interface Note {
  _id: string;
  title: string;
  content: string;
  wordCount: number;
  createdAt: string;
  updatedAt: string;
}

export const createNote = async (): Promise<Note> => {
  const res = await api.post("/notes", {
    title: "Untitled",
    content: "",
  });
  return res.data.note;
};

export const getNotes = async (): Promise<Note[]> => {
  const res = await api.get("/notes");
  return res.data.notes;
};

export const getNote = async (id: string): Promise<Note> => {
  const res = await api.get(`/notes/${id}`);
  return res.data.note;
};

export const saveNote = async (
  id: string,
  title: string,
  content: string
): Promise<Note> => {
  const res = await api.put(`/notes/${id}`, { title, content });
  return res.data.note;
};

export const deleteNote = async (id: string): Promise<void> => {
  await api.delete(`/notes/${id}`);
};