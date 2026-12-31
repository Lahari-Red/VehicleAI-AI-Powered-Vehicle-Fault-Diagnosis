from pydantic import BaseModel
from typing import Optional


class DocumentMetadata(BaseModel):
    document_id: str
    original_filename: str
    saved_filename: str
    vehicle_make: Optional[str] = None
    vehicle_model: Optional[str] = None
    vehicle_year: Optional[str] = None
    upload_timestamp: str
    total_chunks: int