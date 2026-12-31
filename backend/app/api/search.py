from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.vector_store import search
from app.services.llm_service import generate_answer

router = APIRouter()


class SearchRequest(BaseModel):
    query: str


@router.post("/search")
def search_documents(request: SearchRequest):
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    retrieved_chunks = search(query=request.query, top_k=5)
    answer = generate_answer(query=request.query, retrieved_chunks=retrieved_chunks)

    return {
        "query": request.query,
        "answer": answer,
        "retrieved_chunks": retrieved_chunks
    }