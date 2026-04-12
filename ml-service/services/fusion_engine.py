"""
Fusion engine: combines behavioral, textual, and anomaly signals into a final
authenticity score using a calibrated weighted ensemble approach.

Key fixes:
- Recalibrated scoring to avoid over-penalization on short sessions
- Added data-availability-aware weighting
- Improved confidence calculation with non-linear scaling
- Flag penalties are proportional to confidence, not flat
- Verdict thresholds now account for confidence
"""
from typing import List, Optional
from schemas.session_schema import SuspicionFlag


SEVERITY_WEIGHTS = {
    "CRITICAL": 22,
    "HIGH": 10,
    "MEDIUM": 5,
    "LOW": 2,
}


def compute_behavioral_score(features: dict) -> float:
    score = 100.0
    total_words = features.get("total_words", 0)
    total_keystrokes = features.get("total_keystrokes", 0)

    cv = features.get("flight_cv", 0.5)
    avg_speed = features.get("avg_typing_speed", 0)

    if total_keystrokes >= 30:
        if cv < 0.08:
            score -= 28
        elif cv < 0.15:
            score -= (0.15 - cv) / 0.15 * 18
        elif cv < 0.25:
            score -= (0.25 - cv) / 0.25 * 8
        if cv >= 0.4:
            score = min(100, score + 3)

    if avg_speed > 200 and total_keystrokes > 100:
        score -= 12
    elif avg_speed > 150 and total_keystrokes > 100:
        score -= 5

    error_rate = features.get("error_rate", 0.05)
    if total_words > 80:
        if error_rate < 0.002:
            score -= 14
        elif error_rate < 0.01:
            score -= 7
        elif 0.03 <= error_rate <= 0.15:
            score = min(100, score + 3)

    paste_ratio = features.get("paste_ratio", 0)
    if paste_ratio > 0.7:
        score -= 35
    elif paste_ratio > 0.4:
        score -= 20
    elif paste_ratio > 0.2:
        score -= 10
    elif paste_ratio > 0.05:
        score -= paste_ratio * 20

    pause_count = features.get("pause_count", 0)
    long_pauses = features.get("long_pauses", 0)
    if total_words > 50:
        expected_pauses = max(1, total_words // 60)
        if pause_count == 0 and avg_speed > 40:
            score -= 10
        elif pause_count >= expected_pauses:
            score = min(100, score + 4)
        if long_pauses > 0:
            score = min(100, score + min(long_pauses * 2, 6))

    burst_std_len = features.get("burst_std_len", 5)
    burst_count = features.get("burst_count", 0)
    if burst_count > 5:
        if burst_std_len < 1.0:
            score -= 8
        elif burst_std_len >= 3.0:
            score = min(100, score + 3)

    dwell_std = features.get("dwell_std", 20)
    dwell_mean = features.get("dwell_mean", 80)
    if dwell_mean > 0 and total_keystrokes >= 30:
        dwell_cv = dwell_std / dwell_mean
        if dwell_cv < 0.1:
            score -= 8
        elif dwell_cv >= 0.3:
            score = min(100, score + 3)

    return max(0.0, min(100.0, score))


def compute_textual_score(features: dict) -> float:
    score = 100.0
    word_count = features.get("word_count", 0)
    sentence_count = features.get("sentence_count", 0)

    if word_count < 30:
        return 70.0

    sent_cv = features.get("sent_length_cv", 0.5)
    sent_mean = features.get("sent_length_mean", 15)
    if sentence_count >= 4:
        if sent_cv < 0.10:
            score -= 22
        elif sent_cv < 0.20:
            score -= (0.20 - sent_cv) / 0.20 * 15
        elif sent_cv < 0.30:
            score -= (0.30 - sent_cv) / 0.30 * 8
        if sent_cv >= 0.5:
            score = min(100, score + 4)

    hapax_ratio = features.get("hapax_ratio", 0.4)
    if word_count >= 50:
        if hapax_ratio < 0.15:
            score -= 16
        elif hapax_ratio < 0.25:
            score -= (0.25 - hapax_ratio) / 0.25 * 10
        elif hapax_ratio >= 0.5:
            score = min(100, score + 4)

    type_token_ratio = features.get("type_token_ratio", 0.5)
    if word_count >= 100:
        if type_token_ratio < 0.3:
            score -= 8
        elif type_token_ratio >= 0.7:
            score = min(100, score + 3)

    transition_rate = features.get("transition_rate", 0)
    if transition_rate > 0.5:
        score -= 18
    elif transition_rate > 0.35:
        score -= 12
    elif transition_rate > 0.2:
        score -= 6

    para_cv = features.get("para_length_cv", 0.5)
    para_count = features.get("para_count", 1)
    if para_count >= 3:
        if para_cv < 0.15:
            score -= 8
        elif para_cv >= 0.4:
            score = min(100, score + 3)

    filler_rate = features.get("filler_rate", 0)
    if filler_rate > 0.015:
        score = min(100, score + 5)
    elif filler_rate > 0.008:
        score = min(100, score + 2)

    em_dash_count = features.get("em_dash_count", 0)
    ellipsis_count = features.get("ellipsis_count", 0)
    exclamation_count = features.get("exclamation_count", 0)
    question_count = features.get("question_count", 0)
    variety_score = sum([
        2 if em_dash_count > 0 else 0,
        2 if ellipsis_count > 0 else 0,
        1 if exclamation_count > 0 else 0,
        1 if question_count > 0 else 0,
    ])
    score = min(100, score + variety_score)

    word_len_cv = features.get("word_len_cv", 0.4)
    if word_len_cv < 0.2:
        score -= 5
    elif word_len_cv >= 0.5:
        score = min(100, score + 2)

    flesch = features.get("flesch_score", 50)
    if flesch > 80 and sent_mean < 12:
        score -= 5

    return max(0.0, min(100.0, score))


def fuse_scores(
    behavioral_score: float,
    textual_score: float,
    flags: List[SuspicionFlag],
    metadata_words: int,
    dna_match_score: Optional[float] = None,
) -> dict:
    # Non-linear confidence
    if metadata_words < 30:
        confidence = 0.1
    elif metadata_words < 80:
        confidence = 0.1 + (metadata_words - 30) / 50 * 0.4
    elif metadata_words < 200:
        confidence = 0.5 + (metadata_words - 80) / 120 * 0.35
    else:
        confidence = min(1.0, 0.85 + (metadata_words - 200) / 400 * 0.15)

    # Weighted ensemble
    if dna_match_score is not None:
        raw_score = (
            behavioral_score * 0.40
            + textual_score * 0.30
            + dna_match_score * 0.30
        )
    else:
        if metadata_words < 50:
            beh_weight, txt_weight = 0.45, 0.55
        elif metadata_words < 150:
            beh_weight, txt_weight = 0.58, 0.42
        else:
            beh_weight, txt_weight = 0.65, 0.35
        raw_score = behavioral_score * beh_weight + textual_score * txt_weight

    # Confidence-scaled penalties
    confidence_factor = max(0.4, confidence)
    raw_penalty = sum(SEVERITY_WEIGHTS.get(f.severity, 0) for f in flags)
    flag_penalty = min(raw_penalty * confidence_factor, 40)

    final_score = max(0.0, raw_score - flag_penalty)

    # Confidence-aware verdict thresholds
    if metadata_words < 30:
        verdict = "INSUFFICIENT_DATA"
    else:
        if confidence >= 0.7:
            human_threshold, ai_threshold = 72, 42
        elif confidence >= 0.5:
            human_threshold, ai_threshold = 68, 38
        else:
            human_threshold, ai_threshold = 62, 32

        if final_score >= human_threshold:
            verdict = "HUMAN"
        elif final_score >= ai_threshold:
            verdict = "MIXED"
        else:
            verdict = "AI_SUSPECTED"

    critical_flags = [f for f in flags if f.severity == "CRITICAL"]
    if critical_flags and verdict == "HUMAN":
        verdict = "MIXED"
    if len(critical_flags) >= 2 and verdict != "AI_SUSPECTED":
        verdict = "AI_SUSPECTED"

    return {
        "authenticityScore": round(final_score, 1),
        "confidence": round(confidence, 3),
        "behavioralScore": round(behavioral_score, 1),
        "textualScore": round(textual_score, 1),
        "dnaMatchScore": round(dna_match_score, 1) if dna_match_score is not None else None,
        "verdict": verdict,
        "rawScore": round(raw_score, 1),
        "flagPenalty": round(flag_penalty, 1),
    }
