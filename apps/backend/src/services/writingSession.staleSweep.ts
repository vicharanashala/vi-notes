import WritingSession from "@/models/writingSession.model";

const PING_INTERVAL_MS = 30_000;
const STALE_MULTIPLIER = 4;
const SWEEP_INTERVAL_MS = 60_000;

const STALE_THRESHOLD_MS = PING_INTERVAL_MS * STALE_MULTIPLIER;

async function sweepStaleWritingSessions() {
  const cutoff = new Date(Date.now() - STALE_THRESHOLD_MS);

  try {
    const result = await WritingSession.updateMany(
      {
        status: "active",
        $or: [{ lastPingAt: null, createdAt: { $lt: cutoff } }, { lastPingAt: { $lt: cutoff } }],
      },
      { $set: { status: "ended", endedAt: new Date() } },
    );

    if (result.modifiedCount > 0) {
      console.info(`[writingSession sweep] Ended ${result.modifiedCount} stale session(s)`);
    }
  } catch (err) {
    console.error("[writingSession sweep] Error sweeping stale sessions:", err);
  }
}

let sweepTimer: ReturnType<typeof setInterval> | null = null;

export function startStaleWritingSessionSweep() {
  if (sweepTimer) return;

  sweepTimer = setInterval(() => void sweepStaleWritingSessions(), SWEEP_INTERVAL_MS);

  void sweepStaleWritingSessions();
  console.info("[writingSession sweep] Started");
}

export function stopStaleWritingSessionSweep() {
  if (sweepTimer) {
    clearInterval(sweepTimer);
    sweepTimer = null;
  }
}
