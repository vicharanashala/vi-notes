export interface Note {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  tags: string[];
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
}
