from pydantic import BaseModel
from typing import List


class DiagnosisRequest(BaseModel):
    query: str


class ReferencedDocument(BaseModel):
    source: str
    chunk_index: int
    relevance_score: float


class DiagnosisResponse(BaseModel):
    query: str
    diagnosis: str
    possible_causes: List[str]
    recommended_checks: List[str]
    confidence: str
    referenced_documents: List[ReferencedDocument]