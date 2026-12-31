from pydantic import BaseModel
from typing import List, Optional


class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage]


class ChatReferencedDocument(BaseModel):
    source: str
    chunk_index: int
    relevance_score: float


class ChatResponse(BaseModel):
    reply: str
    confidence: str
    referenced_documents: List[ChatReferencedDocument]