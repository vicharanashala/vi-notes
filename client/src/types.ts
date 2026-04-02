export interface KeystrokeLog {
  key: string;
  timestamp: number;
  type: "down" | "up";
}

export interface Note {
  id: number;
  title: string;
  content: string;
}