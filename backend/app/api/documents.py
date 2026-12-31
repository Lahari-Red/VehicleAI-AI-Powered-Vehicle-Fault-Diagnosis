from fastapi import APIRouter, HTTPException, Form
from typing import Optional, List

from app.models.document import DocumentMetadata
from app.services.document_store import list_documents, get_document, delete_document
from app.services.vector_store import delete_document_chunks

router = APIRouter(prefix="/documents")


@router.get("", response_model=List[DocumentMetadata])
def get_documents():
    return list_documents()


@router.delete("/{document_id}")
def remove_document(document_id: str):
    doc = get_document(document_id)
    if not doc:
        raise HTTPException(status_code=404, detail=f"Document '{document_id}' not found.")

    delete_document_chunks(doc["saved_filename"])
    delete_document(document_id)

    return {
        "status": "deleted",
        "document_id": document_id,
        "filename": doc["original_filename"]
    }