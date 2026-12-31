from langchain_text_splitters import RecursiveCharacterTextSplitter


CHUNK_SIZE = 500
CHUNK_OVERLAP = 50


def chunk_text(text: str, source_filename: str) -> list[dict]:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        separators=["\n\n", "\n", ".", " ", ""]
    )

    chunks = splitter.split_text(text)

    return [
        {
            "chunk_index": i,
            "text": chunk,
            "char_count": len(chunk),
            "source": source_filename
        }
        for i, chunk in enumerate(chunks)
    ]