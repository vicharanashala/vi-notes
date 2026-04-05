export type EditorEvent = {
  sessionId: string;
  type: "keydown" | "keyup" | "paste" | "delete";
  key?: string;
  timestamp: number;
  pasteLength?: number;
};