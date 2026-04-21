/* eslint-disable @typescript-eslint/no-explicit-any */
export type Note = {
  id: string;
  title: string;
  content: string;
  userId: string;
  sessionId?: string;
  createdAt: string;
  updatedAt: string;
  savedAt?: string;
  report?: any;
};
