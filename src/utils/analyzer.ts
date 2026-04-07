import type { Event } from "../types";

export interface AnalysisResult {
  isSuspicious: boolean;
  tabSwitchCount: number;
}

export function analyze(events: Event[]): AnalysisResult {
  let tabSwitchCount = 0;
  let isSuspicious = false;

  for (let i = 0; i < events.length; i += 1) {
    if (events[i].type === "TAB_SWITCH") {
      tabSwitchCount += 1;

      const nextEvent = events[i + 1];
      if (nextEvent?.type === "LARGE_INPUT") {
        isSuspicious = true;
      }
    }
  }

  return {
    isSuspicious,
    tabSwitchCount
  };
}
