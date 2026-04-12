from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import logging

from schemas.session_schema import AnalyseRequest, AnalysisResult
from services.feature_engineering import extract_behavioral_features
from services.text_analysis import extract_text_features
from services.anomaly_detection import detect_anomalies
from services.fusion_engine import compute_behavioral_score, compute_textual_score, fuse_scores

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("vi-notes-ml")

app = FastAPI(
    title="Vi-Notes ML Service",
    description="Writing authenticity analysis: behavioral + textual + anomaly detection",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5000", "http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "vi-notes-ml"}


@app.post("/analyse", response_model=dict)
async def analyse(request: AnalyseRequest):
    """
    Full analysis pipeline:
    1. Extract behavioral features from keystroke/paste data
    2. Extract textual/linguistic features from content
    3. Run anomaly detection (rule-based flags)
    4. Fuse all signals into final authenticity score
    """
    logger.info(f"Analysing session {request.session_id} | words={request.metadata.totalWords}")

    try:
        # Step 1: Feature extraction
        behavioral_features = extract_behavioral_features(
            request.keystroke_events,
            request.paste_events,
            request.metadata,
        )
        text_features = extract_text_features(request.content)

        # Step 2: Anomaly detection
        flags = detect_anomalies(
            request.keystroke_events,
            request.paste_events,
            request.metadata,
            behavioral_features,
            text_features,
        )

        # Step 3: Component scores
        behavioral_score = compute_behavioral_score(behavioral_features)
        textual_score = compute_textual_score(text_features)

        # Step 4: Fusion
        fused = fuse_scores(
            behavioral_score=behavioral_score,
            textual_score=textual_score,
            flags=flags,
            metadata_words=request.metadata.totalWords,
            dna_match_score=None,  # DNA matching added in next iteration
        )

        result = AnalysisResult(
            authenticityScore=fused["authenticityScore"],
            confidence=fused["confidence"],
            flags=flags,
            behavioralScore=fused["behavioralScore"],
            textualScore=fused["textualScore"],
            dnaMatchScore=fused["dnaMatchScore"],
            verdict=fused["verdict"],
        )

        logger.info(
            f"Session {request.session_id}: score={result.authenticityScore} "
            f"verdict={result.verdict} flags={len(flags)}"
        )

        return {"result": result.model_dump()}

    except Exception as e:
        logger.error(f"Analysis failed for session {request.session_id}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
