import { apiClient } from "./client";
import { SessionPayload, SessionRecord } from "../types";

export async function saveWritingSession(payload: SessionPayload): Promise<SessionRecord> {
  const response = await apiClient.post<SessionRecord>("/sessions", payload);
  return response.data;
}

export async function fetchWritingSessions(): Promise<SessionRecord[]> {
  const response = await apiClient.get<SessionRecord[]>("/sessions");
  return response.data;
}

export async function deleteWritingSession(id: string): Promise<{ message: string }> {
  const response = await apiClient.delete<{ message: string }>(`/sessions/${id}`);
  return response.data;
}

export async function deleteAllWritingSessions(): Promise<{ message: string; deletedCount: number }> {
  const response = await apiClient.delete<{ message: string; deletedCount: number }>("/sessions");
  return response.data;
}
