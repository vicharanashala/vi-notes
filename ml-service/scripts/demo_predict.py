from __future__ import annotations

import json

from app.schemas import PasteSummary, PredictRequest, TimingSummary
from app.scoring import score_request


def main() -> None:
    request = PredictRequest(
        sessionId="demo-session",
        content="This is a sample writing session. It was typed with pauses and revisions.",
        wordCount=13,
        timingSummary=TimingSummary(totalKeystrokes=28, avgHoldMs=92, avgGapMs=141),
        pasteSummary=PasteSummary(totalEvents=1, totalChars=5),
    )
    response = score_request(request)
    print(json.dumps({
        "service": response.service,
        "modelVersion": response.modelVersion,
        "ready": response.ready,
        "label": response.label,
        "authenticityScore": response.authenticityScore,
        "explanation": response.explanation,
        "recommendation": response.recommendation,
        "features": {
            "pasteFraction": response.features.pasteFraction,
            "keystrokesPerChar": response.features.keystrokesPerChar,
            "timingCoverage": response.features.timingCoverage,
            "sentenceLenVariance": response.features.sentenceLenVariance,
            "vocabDiversity": response.features.vocabDiversity,
            "avgGapMs": response.features.avgGapMs,
            "avgHoldMs": response.features.avgHoldMs,
            "sentenceCount": response.features.sentenceCount,
            "charCount": response.features.charCount,
            "wordCount": response.features.wordCount,
        },
        "signals": response.signals,
    }, indent=2))


if __name__ == "__main__":
    main()
