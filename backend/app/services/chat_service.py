import logging
from typing import List

from app.models.chat import ChatMessage, ChatResponse, ChatReferencedDocument
from app.services.vector_store import search
from app.services.llm_service import load_llm, MODEL, FALLBACK_MODEL
from fastapi import HTTPException

logger = logging.getLogger(__name__)

CHAT_SYSTEM_PROMPT = (
    "You are VehicleAI, an assistant specialized in vehicle diagnostics and maintenance. "
    "Answer ONLY using the supplied manual context below. "
    "If the answer cannot be found in the context, say clearly that you cannot determine "
    "it from the uploaded manuals. Never fabricate repair procedures, part numbers, or "
    "torque specs. Be concise and practical. When relevant, mention which manual section "
    "your answer is based on."
)

# How many recent user turns to fold into the retrieval query.
# Keeps retrieval grounded in recent context (e.g. "2019 Camry... engine knocking...
# only while accelerating") without the cost of a separate summarization LLM call.
RETRIEVAL_CONTEXT_TURNS = 3


def _build_retrieval_query(messages: List[ChatMessage]) -> str:
    """Combine the last few user messages into a single retrieval query,
    so context from earlier in the conversation (e.g. vehicle make/model)
    isn't lost when the latest message alone is too short to retrieve well."""
    user_turns = [m.content for m in messages if m.role == "user"]
    recent = user_turns[-RETRIEVAL_CONTEXT_TURNS:]
    return " ".join(recent).strip()


def _build_chat_prompt(messages: List[ChatMessage], retrieved_chunks: list) -> list:
    """Assemble the full message list sent to Groq: system prompt, retrieved
    context injected as a system-style note, then the real conversation history."""
    context_parts = []
    for i, chunk in enumerate(retrieved_chunks, start=1):
        context_parts.append(f"Chunk {i} (source: {chunk['source']}):\n{chunk['text']}")
    context = "\n\n".join(context_parts) if context_parts else "No relevant manual content found."

    full_system_prompt = (
        f"{CHAT_SYSTEM_PROMPT}\n\n"
        f"--- Relevant manual excerpts ---\n{context}\n--- End of excerpts ---"
    )

    groq_messages = [{"role": "system", "content": full_system_prompt}]
    for m in messages:
        groq_messages.append({"role": m.role, "content": m.content})

    return groq_messages


def generate_chat_reply(messages: List[ChatMessage]) -> ChatResponse:
    if not messages:
        raise HTTPException(status_code=400, detail="messages cannot be empty.")

    retrieval_query = _build_retrieval_query(messages)
    if not retrieval_query:
        raise HTTPException(status_code=400, detail="No user message found to respond to.")

    logger.info(f"Chat retrieval query: {retrieval_query}")
    retrieved_chunks = search(query=retrieval_query, top_k=5)

    if not retrieved_chunks:
        # Don't hard-fail like /diagnose does — a chat assistant should be able
        # to say "I don't have manuals for that" rather than erroring out.
        return ChatResponse(
            reply="I don't have any uploaded manuals to draw from yet. Please upload a vehicle manual first.",
            confidence="Low",
            referenced_documents=[],
        )

    groq_messages = _build_chat_prompt(messages, retrieved_chunks)
    client = load_llm()

    def call_groq(model: str) -> str:
        response = client.chat.completions.create(model=model, messages=groq_messages)
        return response.choices[0].message.content

    try:
        reply_text = call_groq(MODEL)
    except Exception:
        try:
            reply_text = call_groq(FALLBACK_MODEL)
        except Exception as e:
            raise HTTPException(status_code=503, detail=f"Groq API unavailable: {str(e)}")

    referenced_documents = [
        ChatReferencedDocument(
            source=chunk["source"],
            chunk_index=chunk["chunk_index"],
            relevance_score=chunk["score"],
        )
        for chunk in retrieved_chunks
    ]

    # Simple heuristic confidence based on retrieval quality (chroma distance:
    # lower is better/more similar). Not as rigorous as the JSON-mode confidence
    # in /diagnose, but good enough for chat — keeps this endpoint fast and
    # avoids forcing the LLM into structured JSON mode for every reply.
    best_score = min(c["score"] for c in retrieved_chunks)
    confidence = "High" if best_score < 0.4 else "Medium" if best_score < 0.7 else "Low"

    return ChatResponse(
        reply=reply_text,
        confidence=confidence,
        referenced_documents=referenced_documents,
    )