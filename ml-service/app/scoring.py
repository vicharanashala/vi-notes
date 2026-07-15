from __future__ import annotations

from dataclasses import asdict, dataclass
from math import log1p
from pathlib import Path
import json
import os
import re
from typing import Any

from .schemas import FeatureVector, PredictRequest, PredictResponse


DEFAULT_MODEL_VERSION = "heuristic-scaffold-v1"
MODEL_FEATURES = [
    "pasteFraction",
    "keystrokesPerChar",
    "timingCoverage",
    "sentenceLenVariance",
    "vocabDiversity",
]


def clamp01(value: float) -> float:
    return max(0.0, min(1.0, value))


def label_for_score(score: int) -> str:
    if score >= 71:
        return "High"
    if score >= 36:
        return "Mixed"
    return "Low"


def explanation_for_label(label: str, signals: list[dict[str, Any]]) -> str:
    if not signals:
        base = "No major anomalies detected."
    else:
        base = "; ".join(signal["note"] for signal in signals[:3])

    if label == "High":
        return f"The session looks broadly human-authored. {base}"
    if label == "Mixed":
        return f"The session has a blend of human and automated signals. {base}"
    return f"The session shows stronger signs of non-live composition. {base}"


def recommendation_for_label(label: str) -> str:
    if label == "High":
        return "Good evidence of live drafting."
    if label == "Mixed":
        return "Review highlighted signals before sharing."
    return "Collect a live-drafting sample for comparison."


def _sentences(content: str) -> list[str]:
    return [s.strip() for s in re.split(r"[.!?]+", content) if s.strip()]


def _words(content: str) -> list[str]:
    return re.findall(r"\b\w+\b", content.lower())


def extract_features(payload: PredictRequest) -> FeatureVector:
    content = payload.content or ""
    char_count = len(content)
    words = _words(content)
    word_count = len(words) if payload.wordCount == 0 else payload.wordCount
    sentences = _sentences(content)
    sentence_lengths = [len(sentence) for sentence in sentences]

    mean_len = sum(sentence_lengths) / max(1, len(sentence_lengths))
    sentence_variance = sum((length - mean_len) ** 2 for length in sentence_lengths) / max(
        1, len(sentence_lengths)
    )
    diversity = len(set(words)) / max(1, len(words))

    paste_fraction = payload.pasteSummary.totalChars / max(1, char_count)
    keystrokes_per_char = payload.timingSummary.totalKeystrokes / max(1, char_count)
    timing_coverage = min(1.0, payload.timingSummary.totalKeystrokes / max(1, int(char_count * 0.6)))

    return FeatureVector(
        pasteFraction=round(paste_fraction, 4),
        keystrokesPerChar=round(keystrokes_per_char, 3),
        timingCoverage=round(timing_coverage, 3),
        sentenceLenVariance=round(sentence_variance, 2),
        vocabDiversity=round(diversity, 3),
        avgGapMs=payload.timingSummary.avgGapMs,
        avgHoldMs=payload.timingSummary.avgHoldMs,
        sentenceCount=len(sentences),
        charCount=char_count,
        wordCount=word_count,
    )


@dataclass(slots=True)
class ModelArtifact:
    version: str
    loaded: bool
    note: str
    kind: str
    thresholds: dict[str, float]
    weights: dict[str, float]
    featureNames: list[str]
    featureMeans: dict[str, float]
    featureStds: dict[str, float]
    bias: float
    coefficients: dict[str, float]
    trainingMetrics: dict[str, float | int]


@dataclass(slots=True)
class ScoredResponse:
    response: PredictResponse
    artifact: ModelArtifact


def load_artifact() -> ModelArtifact:
    path = os.getenv("MODEL_ARTIFACT_PATH")
    default = ModelArtifact(
        version=os.getenv("MODEL_VERSION", DEFAULT_MODEL_VERSION),
        loaded=False,
        note="No model artifact loaded; using deterministic heuristic scaffold.",
        kind="heuristic",
        thresholds={
            "high": 0.71,
            "mixed": 0.36,
        },
        weights={
            "paste": 0.22,
            "keystroke": 0.24,
            "timing": 0.18,
            "sentenceVar": 0.18,
            "vocab": 0.18,
        },
        featureNames=MODEL_FEATURES,
        featureMeans={name: 0.0 for name in MODEL_FEATURES},
        featureStds={name: 1.0 for name in MODEL_FEATURES},
        bias=0.0,
        coefficients={name: 0.0 for name in MODEL_FEATURES},
        trainingMetrics={},
    )

    if not path:
        # Fallback to default path relative to this file
        default_path = Path(__file__).parent.parent / "artifacts" / "model.json"
        if default_path.exists():
            path = str(default_path)
        else:
            return default

    artifact_path = Path(path)
    if not artifact_path.exists():
        return ModelArtifact(
            version=default.version,
            loaded=False,
            note=f"Artifact path not found: {artifact_path}",
            kind=default.kind,
            thresholds=default.thresholds,
            weights=default.weights,
            featureNames=default.featureNames,
            featureMeans=default.featureMeans,
            featureStds=default.featureStds,
            bias=default.bias,
            coefficients=default.coefficients,
            trainingMetrics=default.trainingMetrics,
        )

    try:
        data = json.loads(artifact_path.read_text(encoding="utf-8"))
        feature_names = list(data.get("featureNames", default.featureNames))
        feature_means = {
            key: float(value) for key, value in data.get("featureMeans", default.featureMeans).items()
        }
        feature_stds = {
            key: max(1e-9, float(value)) for key, value in data.get("featureStds", default.featureStds).items()
        }
        coefficients = {
            key: float(value) for key, value in data.get("coefficients", default.coefficients).items()
        }
        return ModelArtifact(
            version=str(data.get("version", default.version)),
            loaded=True,
            note=str(data.get("note", "Model artifact loaded successfully.")),
            kind=str(data.get("kind", "logreg")),
            thresholds={
                "high": float(data.get("thresholds", {}).get("high", default.thresholds["high"])),
                "mixed": float(data.get("thresholds", {}).get("mixed", default.thresholds["mixed"])),
            },
            weights={
                key: float(data.get("weights", {}).get(key, value)) for key, value in default.weights.items()
            },
            featureNames=feature_names,
            featureMeans=feature_means,
            featureStds=feature_stds,
            bias=float(data.get("bias", default.bias)),
            coefficients=coefficients,
            trainingMetrics={
                key: value for key, value in data.get("trainingMetrics", default.trainingMetrics).items()
            },
        )
    except Exception as exc:  # pragma: no cover - startup safety
        return ModelArtifact(
            version=default.version,
            loaded=False,
            note=f"Failed to load artifact: {exc}",
            kind=default.kind,
            thresholds=default.thresholds,
            weights=default.weights,
            featureNames=default.featureNames,
            featureMeans=default.featureMeans,
            featureStds=default.featureStds,
            bias=default.bias,
            coefficients=default.coefficients,
            trainingMetrics=default.trainingMetrics,
        )


def _standardize(value: float, mean: float, std: float) -> float:
    return (value - mean) / max(std, 1e-9)


def _sigmoid(value: float) -> float:
    if value >= 0:
        z = pow(2.718281828459045, -value)
        return 1 / (1 + z)
    z = pow(2.718281828459045, value)
    return z / (1 + z)


def _feature_map(features: FeatureVector) -> dict[str, float]:
    return {
        "pasteFraction": features.pasteFraction,
        "keystrokesPerChar": features.keystrokesPerChar,
        "timingCoverage": features.timingCoverage,
        "sentenceLenVariance": features.sentenceLenVariance,
        "vocabDiversity": features.vocabDiversity,
    }


def _heuristic_prediction(features: FeatureVector, artifact: ModelArtifact) -> tuple[int, str, list[dict[str, Any]], str, str]:
    paste_score = clamp01(1 - features.pasteFraction * 2.8)
    keystroke_score = clamp01(min(1.0, features.keystrokesPerChar / 0.95))
    timing_score = clamp01(features.timingCoverage ** 0.85)
    sentence_score = clamp01(log1p(features.sentenceLenVariance) / log1p(400))
    vocab_score = clamp01((features.vocabDiversity - 0.15) / 0.6 + 0.5)

    weights = artifact.weights
    combined = (
        paste_score * weights["paste"]
        + keystroke_score * weights["keystroke"]
        + timing_score * weights["timing"]
        + sentence_score * weights["sentenceVar"]
        + vocab_score * weights["vocab"]
    )
    authenticity_score = round(clamp01(combined) * 100)
    label = label_for_score(authenticity_score)

    signals: list[dict[str, Any]] = [
        {
            "signal": "Pasted content",
            "weight": weights["paste"],
            "score": round(paste_score, 3),
            "note": f"{round(features.pasteFraction * 100)}% of content appears pasted." if features.charCount else "No paste data.",
        },
        {
            "signal": "Typing density",
            "weight": weights["keystroke"],
            "score": round(keystroke_score, 3),
            "note": f"Keystrokes per character: {features.keystrokesPerChar:.3f}.",
        },
        {
            "signal": "Timing coverage",
            "weight": weights["timing"],
            "score": round(timing_score, 3),
            "note": f"Coverage: {features.timingCoverage * 100:.1f}% of expected live typing activity.",
        },
        {
            "signal": "Sentence variation",
            "weight": weights["sentenceVar"],
            "score": round(sentence_score, 3),
            "note": f"Sentence-length variance: {features.sentenceLenVariance:.2f}.",
        },
        {
            "signal": "Vocabulary diversity",
            "weight": weights["vocab"],
            "score": round(vocab_score, 3),
            "note": f"Type/token diversity: {features.vocabDiversity:.3f}.",
        },
    ]

    explanation = explanation_for_label(label, signals)
    return authenticity_score, label, signals, explanation, recommendation_for_label(label)


def _model_prediction(features: FeatureVector, artifact: ModelArtifact) -> tuple[int, str, list[dict[str, Any]], str, str]:
    feature_map = _feature_map(features)
    z_values = {
        name: _standardize(feature_map[name], artifact.featureMeans.get(name, 0.0), artifact.featureStds.get(name, 1.0))
        for name in artifact.featureNames
    }
    linear = artifact.bias + sum(artifact.coefficients.get(name, 0.0) * z_values[name] for name in artifact.featureNames)
    human_probability = _sigmoid(linear)
    authenticity_score = round(human_probability * 100)
    label = label_for_score(authenticity_score)

    contributions = [
        {
            "signal": name,
            "weight": round(artifact.coefficients.get(name, 0.0), 4),
            "score": round(human_probability if artifact.coefficients.get(name, 0.0) == 0 else clamp01(abs(artifact.coefficients.get(name, 0.0) * z_values[name])), 3),
            "note": f"value={feature_map[name]:.4f}, z={z_values[name]:.3f}"
        }
        for name in artifact.featureNames
    ]
    contributions.sort(key=lambda item: abs(item["weight"]), reverse=True)

    notes = []
    if human_probability >= artifact.thresholds.get("high", 0.71):
        notes.append("Model prediction is strongly aligned with human-authored writing.")
    elif human_probability >= artifact.thresholds.get("mixed", 0.36):
        notes.append("Model prediction is mixed and should be interpreted with the heuristic report.")
    else:
        notes.append("Model prediction leans toward AI-assisted or pasted composition.")

    explanation = " ".join(notes)
    recommendation = recommendation_for_label(label)
    return authenticity_score, label, contributions, explanation, recommendation


def score_request(payload: PredictRequest, artifact: ModelArtifact | None = None) -> PredictResponse:
    artifact = artifact or load_artifact()
    features = extract_features(payload)
    if artifact.loaded and artifact.kind == "logreg":
        authenticity_score, label, signals, explanation, recommendation = _model_prediction(features, artifact)
    else:
        authenticity_score, label, signals, explanation, recommendation = _heuristic_prediction(features, artifact)

    response = PredictResponse(
        service="vi-notes-ml-inference",
        modelVersion=artifact.version,
        ready=artifact.loaded,
        label=label,
        authenticityScore=authenticity_score,
        explanation=explanation,
        recommendation=recommendation,
        features=features,
        signals=signals,
    )
    return response


def build_version_note(artifact: ModelArtifact) -> str:
    if artifact.loaded:
        return artifact.note
    return f"{artifact.note} Ready for future ML weights/artifacts."
