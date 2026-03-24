export function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function countWords(text) {
  return text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
}

export function countSentences(text) {
  return (text.match(/[.!?]+/g) || []).length;
}

export function calcHumanScore(totalChars, pastedChars) {
  if (totalChars === 0) return 100;
  return Math.max(0, Math.round(100 - (pastedChars / totalChars) * 100));
}

export function getScoreColor(score) {
  if (score >= 75) return "var(--accent)";
  if (score >= 40) return "#ffd84a";
  return "var(--warn)";
}

export function getScoreDesc(score) {
  if (score >= 75) return "Likely human-typed";
  if (score >= 40) return "Mixed signals";
  return "High paste ratio";
}

export function groupTypingEvents(events) {
  const result = [];
  for (const evt of [...events].reverse()) {
    const last = result[result.length - 1];
    if (evt.type === "typing" && last?.type === "typing" && evt.ts - last.ts < 2000) {
      const prevTotal = (last.avgGap ?? 0) * (last.count ?? 1);
      const newCount = (last.count ?? 1) + 1;
      last.avgGap = evt.gap ? (prevTotal + evt.gap) / newCount : last.avgGap;
      last.maxGap = Math.max(last.maxGap ?? 0, evt.gap ?? 0);
      last.count = newCount;
      last.ts = evt.ts;
    } else {
      result.push({ ...evt, count: 1, avgGap: evt.gap, maxGap: evt.gap });
    }
  }
  return result.reverse();
}