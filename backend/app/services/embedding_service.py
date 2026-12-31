import json
from pathlib import Path
from typing import List
from sentence_transformers import SentenceTransformer

EMBEDDINGS_DIR = Path(__file__).resolve().parent.parent.parent / "data" / "embeddings"

_model: SentenceTransformer | None = None


def load_embedding_model() -> SentenceTransformer:
    global _model
    if _model is None:
        _model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
    return _model


def generate_single_embedding(text: str) -> list[float]:
    model = load_embedding_model()
    return model.encode(text).tolist()


def generate_embeddings(chunks: list[dict]) -> list[dict]:
    model = load_embedding_model()
    texts = [chunk["text"] for chunk in chunks]
    vectors = model.encode(texts)

    embedded_chunks = []
    for i, chunk in enumerate(chunks):
        embedded_chunks.append({
            "chunk_index": chunk["chunk_index"],
            "chunk_text": chunk["text"],
            "embedding": vectors[i].tolist(),
            "source_filename": chunk["source"]
        })

    return embedded_chunks


def save_embeddings(embedded_chunks: list[dict], saved_filename: str) -> str:
    EMBEDDINGS_DIR.mkdir(parents=True, exist_ok=True)

    stem = Path(saved_filename).stem
    output_filename = f"{stem}_embeddings.json"
    output_path = EMBEDDINGS_DIR / output_filename

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(embedded_chunks, f)

    return output_filename