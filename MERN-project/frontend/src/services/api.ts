import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5000/api" });

export const saveNote = (data: any) => API.post("/notes/save", data);
export const getNote = (fileName: string) => API.get(`/notes/${fileName}`);