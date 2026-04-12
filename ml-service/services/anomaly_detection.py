"""
Anomaly detection: rule-based + statistical checks that flag suspicious patterns.
Fixed: threshold calibration, edge-case handling, better evidence reporting.
"""
from typing import List
from schemas.session_schema import KeystrokeEvent, PasteEvent, SessionMetadata, SuspicionFlag
import numpy as np


def detect_anomalies(
    keystroke_events: List[KeystrokeEvent],
    paste_events: List[PasteEvent],
    metadata: SessionMetadata,
    behavioral_features: dict,
    text_features: dict,
) -> List[SuspicionFlag]:
    flags: List[SuspicionFlag] = []
    flags += _check_paste_anomalies(paste_events, metadata)
    flags += _check_typing_rhythm(keystroke_events, metadata, behavioral_features)
    flags += _check_text_regularity(text_features, metadata)
    flags += _check_zero_keystrokes(keystroke_events, metadata)
    flags += _check_speed_constancy(keystroke_events, behavioral_features)
    return flags


def _check_paste_anomalies(
    paste_events: List[PasteEvent], metadata: SessionMetadata
) -> List[SuspicionFlag]:
    flags = []
    if not paste_events:
        return flags

    total_pasted = metadata.pastedCharacters
    total_chars = max(metadata.totalCharacters, 1)
    paste_fraction = total_pasted / total_chars

    if paste_fraction > 0.6:
        flags.append(SuspicionFlag(
            type="HIGH_PASTE_RATIO",
            severity="CRITICAL",
            description=f"{paste_fraction*100:.1f}% of content was pasted rather than typed.",
            evidence={
                "pastedCharacters": total_pasted,
                "totalCharacters": total_chars,
                "pasteRatio": round(paste_fraction, 3),
            },
        ))
    elif paste_fraction > 0.25:
        flags.append(SuspicionFlag(
            type="MODERATE_PASTE_RATIO",
            severity="HIGH",
            description=f"{paste_fraction*100:.1f}% of content was pasted rather than typed.",
            evidence={"pasteRatio": round(paste_fraction, 3)},
        ))

    # Large single paste events (> 400 chars = a full paragraph)
    large_pastes = [e for e in paste_events if e.charCount > 400]
    for p in large_pastes:
        flags.append(SuspicionFlag(
            type="LARGE_PASTE_EVENT",
            severity="HIGH",
            description=f"Single paste of {p.charCount} characters (~{p.wordCount} words) at position {p.position}.",
            evidence={"charCount": p.charCount, "wordCount": p.wordCount, "position": p.position},
        ))

    return flags


def _check_typing_rhythm(
    keystroke_events: List[KeystrokeEvent],
    metadata: SessionMetadata,
    features: dict,
) -> List[SuspicionFlag]:
    flags = []
    if metadata.totalKeystrokes < 30:
        return flags

    cv = features.get("flight_cv", 1.0)

    # Only flag at very low CV thresholds to avoid false positives
    if cv < 0.08 and metadata.totalKeystrokes > 60:
        flags.append(SuspicionFlag(
            type="ROBOTIC_TYPING_RHYTHM",
            severity="HIGH",
            description=f"Inter-keystroke timing is extremely uniform (CV={cv:.3f}). Human typing shows natural variation of CV > 0.25.",
            evidence={
                "flight_cv": round(cv, 4),
                "flight_mean_ms": round(features.get("flight_mean", 0), 1),
                "threshold": 0.08,
            },
        ))
    elif cv < 0.15 and metadata.totalKeystrokes > 100:
        flags.append(SuspicionFlag(
            type="LOW_RHYTHM_VARIATION",
            severity="MEDIUM",
            description=f"Keystroke timing variation is below typical human range (CV={cv:.3f}).",
            evidence={"flight_cv": round(cv, 4)},
        ))

    # No pauses + very high speed
    if metadata.avgTypingSpeed > 160 and len(metadata.pauseSegments) == 0 and metadata.totalWords > 60:
        flags.append(SuspicionFlag(
            type="NO_PAUSES_HIGH_SPEED",
            severity="HIGH",
            description=f"Writing at {metadata.avgTypingSpeed:.0f} WPM with zero thinking pauses across {metadata.totalWords} words is atypical.",
            evidence={"avgTypingSpeed": metadata.avgTypingSpeed, "totalWords": metadata.totalWords, "pauseCount": 0},
        ))

    # Zero backspaces on substantial content
    if metadata.totalWords > 120 and metadata.backspaceCount == 0:
        flags.append(SuspicionFlag(
            type="ZERO_CORRECTIONS",
            severity="MEDIUM",
            description=f"No corrections (backspaces) detected across {metadata.totalWords} words. Human writers typically make 3-8% error corrections.",
            evidence={"totalWords": metadata.totalWords, "backspaceCount": 0, "expectedErrorRate": "3-8%"},
        ))
    elif metadata.totalWords > 200 and metadata.backspaceCount == 0:
        flags.append(SuspicionFlag(
            type="ZERO_CORRECTIONS",
            severity="HIGH",
            description=f"No corrections across {metadata.totalWords} words — extremely unlikely for human authorship.",
            evidence={"totalWords": metadata.totalWords, "backspaceCount": 0},
        ))

    return flags


def _check_text_regularity(text_features: dict, metadata: SessionMetadata) -> List[SuspicionFlag]:
    flags = []
    if metadata.totalWords < 60:
        return flags

    sent_cv = text_features.get("sent_length_cv", 1.0)
    sentence_count = text_features.get("sentence_count", 0)

    if sent_cv < 0.10 and sentence_count >= 5:
        flags.append(SuspicionFlag(
            type="UNIFORM_SENTENCE_LENGTHS",
            severity="HIGH",
            description=f"Sentence length variation is extremely low (CV={sent_cv:.3f}). AI-generated text tends toward uniform sentence structure.",
            evidence={
                "sentLengthCV": round(sent_cv, 3),
                "sentLengthMean": round(text_features.get("sent_length_mean", 0), 1),
                "sentenceCount": sentence_count,
            },
        ))
    elif sent_cv < 0.18 and sentence_count >= 7:
        flags.append(SuspicionFlag(
            type="LOW_SENTENCE_VARIATION",
            severity="MEDIUM",
            description=f"Sentence length variation is below typical human range (CV={sent_cv:.3f}).",
            evidence={"sentLengthCV": round(sent_cv, 3)},
        ))

    tr = text_features.get("transition_rate", 0)
    if tr > 0.45:
        flags.append(SuspicionFlag(
            type="HEAVY_TRANSITION_WORDS",
            severity="HIGH",
            description=f"Very high density of formal transition phrases (rate={tr:.2f}). AI models overuse 'furthermore', 'moreover', etc.",
            evidence={"transitionRate": round(tr, 3)},
        ))
    elif tr > 0.3:
        flags.append(SuspicionFlag(
            type="ELEVATED_TRANSITION_WORDS",
            severity="MEDIUM",
            description=f"Above-average use of formal transition words (rate={tr:.2f}).",
            evidence={"transitionRate": round(tr, 3)},
        ))

    hapax = text_features.get("hapax_ratio", 0)
    if hapax < 0.15 and metadata.totalWords > 100:
        flags.append(SuspicionFlag(
            type="LOW_VOCABULARY_IDIOSYNCRASY",
            severity="HIGH",
            description=f"Very low proportion of unique word choices (hapax ratio={hapax:.2f}). AI text tends toward predictable vocabulary.",
            evidence={"hapaxRatio": round(hapax, 3), "totalWords": metadata.totalWords},
        ))
    elif hapax < 0.22 and metadata.totalWords > 150:
        flags.append(SuspicionFlag(
            type="LOW_VOCABULARY_IDIOSYNCRASY",
            severity="MEDIUM",
            description=f"Below-average vocabulary idiosyncrasy (hapax ratio={hapax:.2f}).",
            evidence={"hapaxRatio": round(hapax, 3)},
        ))

    return flags


def _check_zero_keystrokes(
    keystroke_events: List[KeystrokeEvent], metadata: SessionMetadata
) -> List[SuspicionFlag]:
    flags = []
    if metadata.totalWords > 20 and metadata.totalKeystrokes == 0:
        flags.append(SuspicionFlag(
            type="CONTENT_WITHOUT_KEYSTROKES",
            severity="CRITICAL",
            description=f"Document contains {metadata.totalWords} words but zero keystroke events were recorded. Content was not typed in this editor.",
            evidence={"totalWords": metadata.totalWords, "totalKeystrokes": 0},
        ))
    return flags


def _check_speed_constancy(
    keystroke_events: List[KeystrokeEvent], features: dict
) -> List[SuspicionFlag]:
    """Check if typing speed is suspiciously constant (no cognitive load variation)."""
    flags = []
    keydowns = [e for e in keystroke_events if e.eventType == "keydown"]
    if len(keydowns) < 80:
        return flags

    window_size = len(keydowns) // 6
    window_speeds = []
    for i in range(6):
        chunk = keydowns[i * window_size: (i + 1) * window_size]
        if len(chunk) < 3:
            continue
        duration_s = (chunk[-1].timestamp - chunk[0].timestamp) / 1000.0
        if duration_s > 1.0:
            wpm = (len(chunk) / 5.0) / (duration_s / 60.0)
            window_speeds.append(wpm)

    if len(window_speeds) >= 4:
        mean_speed = float(np.mean(window_speeds))
        std_speed = float(np.std(window_speeds))
        speed_cv = std_speed / mean_speed if mean_speed > 0 else 0

        if speed_cv < 0.06:
            flags.append(SuspicionFlag(
                type="CONSTANT_TYPING_SPEED",
                severity="HIGH",
                description=f"Typing speed is suspiciously constant across the session (CV={speed_cv:.3f}). Human cognitive load creates natural speed fluctuation.",
                evidence={
                    "speedCV": round(speed_cv, 4),
                    "windowSpeeds": [round(s, 1) for s in window_speeds],
                    "meanWPM": round(mean_speed, 1),
                },
            ))
        elif speed_cv < 0.10:
            flags.append(SuspicionFlag(
                type="LOW_SPEED_VARIATION",
                severity="MEDIUM",
                description=f"Typing speed variation is below typical human range (CV={speed_cv:.3f}).",
                evidence={"speedCV": round(speed_cv, 4), "windowSpeeds": [round(s, 1) for s in window_speeds]},
            ))

    return flags
