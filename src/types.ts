export type EventType = "TAB_SWITCH" | "LARGE_INPUT";

export interface Event {
  type: EventType;
  timestamp: number;
  duration?: number;
}
