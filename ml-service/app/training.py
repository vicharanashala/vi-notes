from __future__ import annotations

import math
import random
from typing import Any

from .schemas import PasteSummary, PredictRequest, TimingSummary
from .scoring import extract_features, MODEL_FEATURES

def mean(values: list[float]) -> float:
    return sum(values) / max(1, len(values))

def std(values: list[float], avg: float) -> float:
    variance = sum((value - avg) ** 2 for value in values) / max(1, len(values))
    return math.sqrt(variance) or 1.0

def sigmoid(value: float) -> float:
    if value >= 0:
        z = math.exp(-value)
        return 1.0 / (1.0 + z)
    z = math.exp(value)
    return z / (1.0 + z)

def train_logistic_regression(
    x_train: list[list[float]],
    y_train: list[int],
    epochs: int,
    lr: float,
    l2: float,
) -> tuple[float, list[float]]:
    weights = [0.0 for _ in MODEL_FEATURES]
    bias = 0.0

    for _ in range(epochs):
        grad_w = [0.0 for _ in weights]
        grad_b = 0.0

        for features, label in zip(x_train, y_train, strict=True):
            linear = bias + sum(weight * value for weight, value in zip(weights, features, strict=True))
            prediction = sigmoid(linear)
            error = prediction - label
            grad_b += error
            for index, value in enumerate(features):
                grad_w[index] += error * value

        sample_count = max(1, len(x_train))
        for index in range(len(weights)):
            grad_w[index] = grad_w[index] / sample_count + l2 * weights[index]
            weights[index] -= lr * grad_w[index]

        grad_b /= sample_count
        bias -= lr * grad_b

    return bias, weights

def predict_probability(bias: float, weights: list[float], features: list[float]) -> float:
    return sigmoid(bias + sum(weight * value for weight, value in zip(weights, features, strict=True)))

def log_loss(probabilities: list[float], labels: list[int]) -> float:
    losses = []
    for probability, label in zip(probabilities, labels, strict=True):
        clipped = min(max(probability, 1e-9), 1 - 1e-9)
        losses.append(-(label * math.log(clipped) + (1 - label) * math.log(1 - clipped)))
    return mean(losses)

def accuracy(probabilities: list[float], labels: list[int]) -> float:
    predictions = [1 if probability >= 0.5 else 0 for probability in probabilities]
    matches = sum(int(prediction == label) for prediction, label in zip(predictions, labels, strict=True))
    return matches / max(1, len(labels))

def parse_sample(row: dict[str, Any]) -> PredictRequest:
    timing = row.get("timingSummary") or {}
    paste = row.get("pasteSummary") or {}

    return PredictRequest(
        sessionId=row.get("sessionId") if isinstance(row.get("sessionId"), str) else None,
        content=str(row.get("content", "")),
        wordCount=int(row.get("wordCount", 0)),
        timingSummary=TimingSummary(
            totalKeystrokes=int(timing.get("totalKeystrokes", 0)),
            avgHoldMs=timing.get("avgHoldMs"),
            avgGapMs=timing.get("avgGapMs"),
        ),
        pasteSummary=PasteSummary(
            totalEvents=int(paste.get("totalEvents", 0)),
            totalChars=int(paste.get("totalChars", 0)),
        ),
    )

def extract_sample_features(row: dict[str, Any]) -> dict[str, float]:
    if isinstance(row.get("features"), dict):
        return {name: float(row["features"][name]) for name in MODEL_FEATURES}

    request = parse_sample(row)
    vector = extract_features(request)
    return {
        "pasteFraction": vector.pasteFraction,
        "keystrokesPerChar": vector.keystrokesPerChar,
        "timingCoverage": vector.timingCoverage,
        "sentenceLenVariance": vector.sentenceLenVariance,
        "vocabDiversity": vector.vocabDiversity,
    }

def train_model_from_rows(
    rows: list[dict[str, Any]],
    epochs: int = 2000,
    lr: float = 0.05,
    l2: float = 0.001,
    test_split: float = 0.25,
    seed: int = 42,
) -> dict[str, Any]:
    if not rows:
        raise ValueError("Training dataset is empty.")

    # Copy list and shuffle with seed
    shuffled_rows = list(rows)
    random.seed(seed)
    random.shuffle(shuffled_rows)

    split_index = max(1, int(len(shuffled_rows) * (1 - test_split)))
    split_index = min(split_index, len(shuffled_rows) - 1) if len(shuffled_rows) > 1 else 1
    train_rows = shuffled_rows[:split_index]
    test_rows = shuffled_rows[split_index:] or shuffled_rows[:1]

    train_features_raw = [extract_sample_features(row) for row in train_rows]
    test_features_raw = [extract_sample_features(row) for row in test_rows]
    train_labels = [1 if row.get("label") == "human" else 0 for row in train_rows]
    test_labels = [1 if row.get("label") == "human" else 0 for row in test_rows]

    means = {name: mean([row[name] for row in train_features_raw]) for name in MODEL_FEATURES}
    stds = {name: std([row[name] for row in train_features_raw], means[name]) for name in MODEL_FEATURES}

    def scale(feature_row: dict[str, float]) -> list[float]:
        return [(feature_row[name] - means[name]) / stds[name] for name in MODEL_FEATURES]

    x_train = [scale(feature_row) for feature_row in train_features_raw]
    x_test = [scale(feature_row) for feature_row in test_features_raw]

    bias, weights = train_logistic_regression(x_train, train_labels, epochs, lr, l2)

    train_probs = [predict_probability(bias, weights, features) for features in x_train]
    test_probs = [predict_probability(bias, weights, features) for features in x_test]

    artifact = {
        "kind": "logreg",
        "version": f"logreg-{seed}-{len(rows)}",
        "note": f"Retrained dynamically on {len(rows)} user labeled samples.",
        "featureNames": MODEL_FEATURES,
        "featureMeans": means,
        "featureStds": stds,
        "bias": bias,
        "coefficients": {name: weight for name, weight in zip(MODEL_FEATURES, weights, strict=True)},
        "thresholds": {"high": 0.71, "mixed": 0.36},
        "weights": {
            "paste": 0.22,
            "keystroke": 0.24,
            "timing": 0.18,
            "sentenceVar": 0.18,
            "vocab": 0.18,
        },
        "trainingMetrics": {
            "samples": len(rows),
            "trainSamples": len(train_rows),
            "testSamples": len(test_rows),
            "trainAccuracy": round(accuracy(train_probs, train_labels), 4),
            "testAccuracy": round(accuracy(test_probs, test_labels), 4),
            "trainLoss": round(log_loss(train_probs, train_labels), 4),
            "testLoss": round(log_loss(test_probs, test_labels), 4),
            "positiveRate": round(sum(train_labels) / max(1, len(train_labels)), 4),
        },
    }
    return artifact
