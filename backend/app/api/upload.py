import uuid
from pathlib import Path
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, UploadFile, File, Form, HTTPException

from app.services.document_parser import extract_text
from app.services.text_chunker import chunk_text
from app.services.vector_store import store_chunks
from app.services.document_store import save_document

router = APIRouter()

UPLOAD_DIR = Path(__file__).resolve().parent.parent.parent / "data" / "uploads"
ALLOWED_EXTENSIONS = {".pdf", ".doc", ".docx"}


@router.post("/upload")
async def upload_files(
    files: List[UploadFile] = File(...),
    vehicle_make: Optional[str] = Form(None),
    vehicle_model: Optional[str] = Form(None),
    vehicle_year: Optional[str] = Form(None)
):
    for file in files:
        ext = Path(file.filename).suffix.lower()
        if ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported file type: '{file.filename}'. Allowed types: .pdf, .doc, .docx"
            )

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    uploaded_files = []

    for file in files:
        original_filename = file.filename
        extension = Path(original_filename).suffix.lower()
        document_id = uuid.uuid4().hex[:8]
        saved_filename = f"{document_id}_{original_filename}"
        save_path = UPLOAD_DIR / saved_filename

        contents = await file.read()
        with open(save_path, "wb") as f:
            f.write(contents)

        extracted_text = extract_text(save_path)
        chunks = chunk_text(extracted_text, original_filename)
        total_stored = store_chunks(chunks, saved_filename)
        upload_timestamp = datetime.now(timezone.utc).isoformat()

        save_document(
            document_id=document_id,
            original_filename=original_filename,
            saved_filename=saved_filename,
            upload_timestamp=upload_timestamp,
            total_chunks=total_stored,
            vehicle_make=vehicle_make,
            vehicle_model=vehicle_model,
            vehicle_year=vehicle_year
        )

        uploaded_files.append({
            "document_id": document_id,
            "original_filename": original_filename,
            "saved_filename": saved_filename,
            "file_extension": extension,
            "file_size_bytes": len(contents),
            "upload_timestamp": upload_timestamp,
            "vehicle_make": vehicle_make,
            "vehicle_model": vehicle_model,
            "vehicle_year": vehicle_year,
            "status": "success",
            "extracted_text_length": len(extracted_text),
            "first_500_characters_preview": extracted_text[:500],
            "total_chunks": len(chunks),
            "total_stored_in_chromadb": total_stored
        })

    return {"uploaded_files": uploaded_files}