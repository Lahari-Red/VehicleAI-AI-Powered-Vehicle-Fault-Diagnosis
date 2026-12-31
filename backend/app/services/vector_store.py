import chromadb
from pathlib import Path
from typing import Optional

from app.services.embedding_service import (
    generate_single_embedding,
    generate_embeddings,
)

CHROMA_DIR = Path(__file__).resolve().parent.parent.parent / "data" / "chroma_db"
COLLECTION_NAME = "vehicle_documents"

_client: Optional[chromadb.PersistentClient] = None
_collection = None


def get_collection():
    global _client, _collection

    if _client is None:
        _client = chromadb.PersistentClient(path=str(CHROMA_DIR))

    if _collection is None:
        _collection = _client.get_or_create_collection(
            name=COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"},
        )

    return _collection


def store_chunks(chunks: list, saved_filename: str) -> int:
    collection = get_collection()

    texts = [chunk["text"] for chunk in chunks]
    embeddings = [item["embedding"] for item in generate_embeddings(chunks)]

    ids = []
    metadatas = []

    for chunk in chunks:
        # Use original filename + chunk index as a stable ID
        doc_id = f"{chunk['source']}__chunk__{chunk['chunk_index']}"

        ids.append(doc_id)

        metadatas.append(
            {
                "source_filename": chunk["source"],
                "chunk_index": chunk["chunk_index"],
                "saved_filename": saved_filename,
            }
        )

    collection.upsert(
        ids=ids,
        embeddings=embeddings,
        documents=texts,
        metadatas=metadatas,
    )

    return len(ids)


def search(query: str, top_k: int = 5) -> list:
    collection = get_collection()

    query_embedding = generate_single_embedding(query)

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k,
        include=["documents", "metadatas", "distances"],
    )

    matches = []

    for rank, (doc, meta, dist) in enumerate(
        zip(
            results["documents"][0],
            results["metadatas"][0],
            results["distances"][0],
        ),
        start=1,
    ):
        matches.append(
            {
                "rank": rank,
                "chunk_index": meta["chunk_index"],
                "score": round(float(dist), 4),
                "text": doc,
                "source": meta["source_filename"],
            }
        )

    return matches


def delete_document_chunks(saved_filename: str):
    collection = get_collection()

    results = collection.get(where={"saved_filename": saved_filename})

    if results and results["ids"]:
        collection.delete(ids=results["ids"])