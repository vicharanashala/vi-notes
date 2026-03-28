import api from "./api";

export interface Note {
  _id: string;
  title: string;
  content: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export const getNotes = async (): Promise<Note[]> => {
  const response = await api.get("/notes");
  return response.data;
};

export const getNoteById = async (id: string): Promise<Note> => {
  const response = await api.get(`/notes/${id}`);
  return response.data;
};

export const createNote = async (
  title: string,
  content: string
): Promise<{ message: string; note: Note }> => {
  const response = await api.post("/notes", { title, content });
  return response.data;
};

export const updateNote = async (
  id: string,
  title: string,
  content: string
): Promise<{ message: string; note: Note }> => {
  const response = await api.put(`/notes/${id}`, { title, content });
  return response.data;
};

export const deleteNote = async (
  id: string
): Promise<{ message: string }> => {
  const response = await api.delete(`/notes/${id}`);
  return response.data;
};
