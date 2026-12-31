import json
from pathlib import Path
from typing import Optional

METADATA_FILE = Path(__file__).resolve().parent.parent.parent / "data" / "documents.json"


def _load() -> dict:
    if not METADATA_FILE.exists():
        return {}
    with open(METADATA_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def _save(data: dict):
    METADATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(METADATA_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)


def save_document(
    document_id: str,
    original_filename: str,
    saved_filename: str,
    upload_timestamp: str,
    total_chunks: int,
    vehicle_make: Optional[str] = None,
    vehicle_model: Optional[str] = None,
    vehicle_year: Optional[str] = None
):
    data = _load()
    data[document_id] = {
        "document_id": document_id,
        "original_filename": original_filename,
        "saved_filename": saved_filename,
        "vehicle_make": vehicle_make,
        "vehicle_model": vehicle_model,
        "vehicle_year": vehicle_year,
        "upload_timestamp": upload_timestamp,
        "total_chunks": total_chunks
    }
    _save(data)


def list_documents() -> list:
    data = _load()
    return list(data.values())


def get_document(document_id: str) -> Optional[dict]:
    data = _load()
    return data.get(document_id)


def delete_document(document_id: str) -> bool:
    data = _load()
    if document_id not in data:
        return False
    del data[document_id]
    _save(data)
    return True