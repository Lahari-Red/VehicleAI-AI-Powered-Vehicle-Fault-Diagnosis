from pathlib import Path
import fitz
from docx import Document


def extract_pdf_text(file_path: Path) -> str:
    text_parts = []
    with fitz.open(str(file_path)) as pdf:
        for page in pdf:
            text_parts.append(page.get_text())
    return "\n".join(text_parts)


def extract_docx_text(file_path: Path) -> str:
    doc = Document(str(file_path))
    paragraphs = [para.text for para in doc.paragraphs if para.text.strip()]
    return "\n".join(paragraphs)


def extract_text(file_path: Path) -> str:
    extension = file_path.suffix.lower()

    if extension == ".pdf":
        return extract_pdf_text(file_path)
    elif extension in {".doc", ".docx"}:
        return extract_docx_text(file_path)
    else:
        raise ValueError(f"Unsupported file type: {extension}")