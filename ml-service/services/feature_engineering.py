"""
Feature engineering: extract numerical signals from raw keystroke + paste data.
These features feed into the behavioral scoring model.
"""
import numpy as np
from typing import List, Optional
from schemas.session_schema import KeystrokeEvent, PasteEvent, SessionMetadata


def extract_behavioral_features(
    keystroke_events: List[KeystrokeEvent],
    paste_events: List[PasteEvent],
    metadata: SessionMetadata,
) -> dict:
    """
    Returns a flat dict of numerical features for ML scoring.
    All features are designed to be robust to session length.
    """
    keydowns = [e for e in keystroke_events if e.eventType == "keydown"]

    # ── Typing speed features ────────────────────────────────────────────────
    flight_times = [e.flightTime for e in keydowns if e.flightTime and e.flightTime > 0]
    dwell_times = [e.dwellTime for e in keystroke_events if e.dwellTime and e.dwellTime > 0]

    flight_mean = np.mean(flight_times) if flight_times else 0
    flight_std = np.std(flight_times) if len(flight_times) > 1 else 0
    flight_cv = flight_std / flight_mean if flight_mean > 0 else 0  # Coefficient of variation

    dwell_mean = np.mean(dwell_times) if dwell_times else 0
    dwell_std = np.std(dwell_times) if len(dwell_times) > 1 else 0

    # ── Pause features ────────────────────────────────────────────────────────
    pauses = metadata.pauseSegments
    pause_durations = [p.duration for p in pauses]
    pause_count = len(pauses)
    pause_mean = np.mean(pause_durations) if pause_durations else 0
    pause_std = np.std(pause_durations) if len(pause_durations) > 1 else 0
    long_pauses = sum(1 for d in pause_durations if d > 10000)  # > 10s

    # ── Burst analysis ────────────────────────────────────────────────────────
    # A "burst" is a sequence of keystrokes with < 300ms gaps between them
    bursts = _compute_bursts(keydowns)
    burst_lengths = [b["length"] for b in bursts]
    burst_mean_len = np.mean(burst_lengths) if burst_lengths else 0
    burst_std_len = np.std(burst_lengths) if len(burst_lengths) > 1 else 0

    # ── Error / correction features ───────────────────────────────────────────
    backspace_count = metadata.backspaceCount
    total_ks = max(metadata.totalKeystrokes, 1)
    error_rate = backspace_count / total_ks

    # ── Paste features ────────────────────────────────────────────────────────
    total_chars = max(metadata.totalCharacters, 1)
    paste_ratio = metadata.pastedCharacters / total_chars
    paste_count = metadata.pasteCount
    avg_paste_size = (
        metadata.pastedCharacters / paste_count if paste_count > 0 else 0
    )

    # ── Rhythm consistency ────────────────────────────────────────────────────
    # Low CV in flight time = unnaturally consistent = AI-suspicious
    # Human writing has high variance in inter-key timing
    rhythm_consistency = 1.0 - min(flight_cv, 1.0)  # 1 = perfectly consistent (bad)

    return {
        "flight_mean": float(flight_mean),
        "flight_std": float(flight_std),
        "flight_cv": float(flight_cv),
        "dwell_mean": float(dwell_mean),
        "dwell_std": float(dwell_std),
        "pause_count": int(pause_count),
        "pause_mean": float(pause_mean),
        "pause_std": float(pause_std),
        "long_pauses": int(long_pauses),
        "burst_count": len(bursts),
        "burst_mean_len": float(burst_mean_len),
        "burst_std_len": float(burst_std_len),
        "error_rate": float(error_rate),
        "backspace_count": int(backspace_count),
        "paste_ratio": float(paste_ratio),
        "paste_count": int(paste_count),
        "avg_paste_size": float(avg_paste_size),
        "rhythm_consistency": float(rhythm_consistency),
        "avg_typing_speed": float(metadata.avgTypingSpeed),
        "total_keystrokes": int(metadata.totalKeystrokes),
        "total_words": int(metadata.totalWords),
    }


def _compute_bursts(keydowns: List[KeystrokeEvent], gap_threshold_ms: float = 300.0) -> List[dict]:
    """Split keystroke stream into 'burst' segments separated by gaps."""
    if not keydowns:
        return []

    sorted_kd = sorted(keydowns, key=lambda e: e.timestamp)
    bursts = []
    current_burst = [sorted_kd[0]]

    for i in range(1, len(sorted_kd)):
        gap = sorted_kd[i].timestamp - sorted_kd[i - 1].timestamp
        if gap <= gap_threshold_ms:
            current_burst.append(sorted_kd[i])
        else:
            if len(current_burst) >= 3:
                bursts.append({"length": len(current_burst), "events": current_burst})
            current_burst = [sorted_kd[i]]

    if len(current_burst) >= 3:
        bursts.append({"length": len(current_burst), "events": current_burst})

    return bursts
