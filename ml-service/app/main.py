from __future__ import annotations

from dataclasses import asdict
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from typing import Any

from .schemas import PasteSummary, PredictRequest, TimingSummary
from .scoring import build_version_note, load_artifact, score_request, ModelArtifact
from .training import train_model_from_rows


ARTIFACT = load_artifact()
SERVICE_NAME = "vi-notes-ml-inference"


def _json_bytes(payload: Any) -> bytes:
    return json.dumps(payload, indent=2, ensure_ascii=False).encode("utf-8")


def _send_json(handler: BaseHTTPRequestHandler, status: int, payload: Any) -> None:
    body = _json_bytes(payload)
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.send_header("Access-Control-Allow-Origin", "*")
    handler.send_header("Access-Control-Allow-Headers", "Content-Type")
    handler.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    handler.end_headers()
    handler.wfile.write(body)


def _read_json(handler: BaseHTTPRequestHandler) -> dict[str, Any]:
    length = int(handler.headers.get("Content-Length", "0"))
    raw = handler.rfile.read(length) if length > 0 else b"{}"
    try:
        return json.loads(raw.decode("utf-8"))
    except json.JSONDecodeError as exc:
        raise ValueError(f"Invalid JSON body: {exc}") from exc


def _parse_predict_request(data: dict[str, Any]) -> PredictRequest:
    if not isinstance(data.get("content"), str):
        raise ValueError("`content` must be a string.")
    if not isinstance(data.get("wordCount"), int) or data["wordCount"] < 0:
        raise ValueError("`wordCount` must be a non-negative integer.")

    timing = data.get("timingSummary") or {}
    paste = data.get("pasteSummary") or {}

    if not isinstance(timing, dict):
        raise ValueError("`timingSummary` must be an object.")
    if not isinstance(paste, dict):
        raise ValueError("`pasteSummary` must be an object.")

    total_keystrokes = timing.get("totalKeystrokes")
    if not isinstance(total_keystrokes, int) or total_keystrokes < 0:
        raise ValueError("`timingSummary.totalKeystrokes` must be a non-negative integer.")

    total_events = paste.get("totalEvents")
    total_chars = paste.get("totalChars")
    if not isinstance(total_events, int) or total_events < 0:
        raise ValueError("`pasteSummary.totalEvents` must be a non-negative integer.")
    if not isinstance(total_chars, int) or total_chars < 0:
        raise ValueError("`pasteSummary.totalChars` must be a non-negative integer.")

    return PredictRequest(
        sessionId=data.get("sessionId") if isinstance(data.get("sessionId"), str) else None,
        content=data["content"],
        wordCount=data["wordCount"],
        timingSummary=TimingSummary(
            totalKeystrokes=total_keystrokes,
            avgHoldMs=timing.get("avgHoldMs"),
            avgGapMs=timing.get("avgGapMs"),
        ),
        pasteSummary=PasteSummary(totalEvents=total_events, totalChars=total_chars),
    )


class ViNotesHandler(BaseHTTPRequestHandler):
    server_version = "ViNotesML/0.1"

    def log_message(self, fmt: str, *args: Any) -> None:  # pragma: no cover - noisy server logs
        return

    def do_OPTIONS(self) -> None:  # noqa: N802
        _send_json(self, HTTPStatus.NO_CONTENT, {})

    def do_GET(self) -> None:  # noqa: N802
        if self.path == "/health":
            _send_json(self, HTTPStatus.OK, {"status": "ok"})
            return

        if self.path == "/version":
            _send_json(
                self,
                HTTPStatus.OK,
                {
                    "service": SERVICE_NAME,
                    "modelVersion": ARTIFACT.version,
                    "artifactLoaded": ARTIFACT.loaded,
                    "note": build_version_note(ARTIFACT),
                },
            )
            return

        _send_json(self, HTTPStatus.NOT_FOUND, {"error": "Not found"})

    def do_POST(self) -> None:  # noqa: N802
        if self.path == "/train":
            try:
                payload = _read_json(self)
                user_rows = payload.get("sessions") or []
                if not isinstance(user_rows, list):
                    raise ValueError("`sessions` must be a list of training samples.")

                # Load pretrained dataset fallback
                pretrained_path = Path(__file__).resolve().parent.parent / "data" / "pretrained_dataset.jsonl"
                rows = []
                if pretrained_path.exists():
                    try:
                        for line in pretrained_path.read_text(encoding="utf-8").splitlines():
                            if line.strip():
                                rows.append(json.loads(line))
                    except Exception as err:
                        print(f"Error loading pretrained dataset: {err}")

                # Combine with user-labeled sessions
                rows.extend(user_rows)

                epochs = int(payload.get("epochs", 2000))
                lr = float(payload.get("lr", 0.05))
                l2 = float(payload.get("l2", 0.001))
                test_split = float(payload.get("test_split", 0.25))

                artifact_dict = train_model_from_rows(
                    rows, epochs=epochs, lr=lr, l2=l2, test_split=test_split
                )

                path = os.getenv("MODEL_ARTIFACT_PATH")
                if path:
                    artifact_path = Path(path)
                    artifact_path.parent.mkdir(parents=True, exist_ok=True)
                    artifact_path.write_text(json.dumps(artifact_dict, indent=2), encoding="utf-8")

                global ARTIFACT
                ARTIFACT = ModelArtifact(
                    version=str(artifact_dict["version"]),
                    loaded=True,
                    note=str(artifact_dict["note"]),
                    kind=str(artifact_dict["kind"]),
                    thresholds=artifact_dict["thresholds"],
                    weights=artifact_dict["weights"],
                    featureNames=artifact_dict["featureNames"],
                    featureMeans=artifact_dict["featureMeans"],
                    featureStds=artifact_dict["featureStds"],
                    bias=float(artifact_dict["bias"]),
                    coefficients=artifact_dict["coefficients"],
                    trainingMetrics=artifact_dict["trainingMetrics"],
                )

                _send_json(
                    self,
                    HTTPStatus.OK,
                    {
                        "status": "ok",
                        "metrics": artifact_dict["trainingMetrics"],
                        "version": artifact_dict["version"],
                    },
                )
            except ValueError as exc:
                _send_json(self, HTTPStatus.BAD_REQUEST, {"error": str(exc)})
            except Exception as exc:
                _send_json(self, HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)})
            return

        if self.path != "/predict":
            _send_json(self, HTTPStatus.NOT_FOUND, {"error": "Not found"})
            return

        try:
            payload = _read_json(self)
            request = _parse_predict_request(payload)
            response = score_request(request, ARTIFACT)
            _send_json(self, HTTPStatus.OK, asdict(response))
        except ValueError as exc:
            _send_json(self, HTTPStatus.BAD_REQUEST, {"error": str(exc)})
        except Exception as exc:  # pragma: no cover - safety net
            _send_json(self, HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)})



def run() -> None:
    host = os.getenv("ML_SERVICE_HOST", "0.0.0.0")
    port = int(os.getenv("ML_SERVICE_PORT", "8001"))
    server = ThreadingHTTPServer((host, port), ViNotesHandler)
    print(f"{SERVICE_NAME} listening on http://{host}:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("Shutting down...")
    finally:
        server.server_close()


if __name__ == "__main__":
    run()
