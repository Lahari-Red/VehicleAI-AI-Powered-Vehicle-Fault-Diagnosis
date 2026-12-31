import logging
import json
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from app.models.diagnosis import DiagnosisRequest, DiagnosisResponse, ReferencedDocument
from app.services.vector_store import search
from app.services.llm_service import generate_diagnosis, stream_diagnosis

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/diagnose", response_model=DiagnosisResponse)
def diagnose(request: DiagnosisRequest):
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    retrieved_chunks = search(query=request.query, top_k=5)

    if not retrieved_chunks:
        raise HTTPException(
            status_code=404,
            detail="No relevant documents found. Please upload vehicle manuals first."
        )

    result = generate_diagnosis(query=request.query, retrieved_chunks=retrieved_chunks)

    referenced_documents = [
        ReferencedDocument(
            source=chunk["source"],
            chunk_index=chunk["chunk_index"],
            relevance_score=chunk["score"]
        )
        for chunk in retrieved_chunks
    ]

    return DiagnosisResponse(
        query=request.query,
        diagnosis=result.get("diagnosis", ""),
        possible_causes=result.get("possible_causes", []),
        recommended_checks=result.get("recommended_checks", []),
        confidence=result.get("confidence", "Low"),
        referenced_documents=referenced_documents
    )


@router.post("/diagnose/stream")
def diagnose_stream(request: DiagnosisRequest):
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    retrieved_chunks = search(query=request.query, top_k=5)

    if not retrieved_chunks:
        raise HTTPException(
            status_code=404,
            detail="No relevant documents found. Please upload vehicle manuals first."
        )

    referenced_documents = [
        {
            "source": chunk["source"],
            "chunk_index": chunk["chunk_index"],
            "relevance_score": chunk["score"]
        }
        for chunk in retrieved_chunks
    ]

    def event_stream():
        # First emit the retrieved chunks metadata
        yield f"data: {json.dumps({'type': 'metadata', 'referenced_documents': referenced_documents})}\n\n"

        # Then stream the LLM tokens
        for token in stream_diagnosis(request.query, retrieved_chunks):
            yield f"data: {json.dumps({'type': 'token', 'content': token})}\n\n"

        yield f"data: {json.dumps({'type': 'done'})}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no"
        }
    )