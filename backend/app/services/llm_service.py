import os
import json
from typing import Optional
from groq import Groq
from dotenv import load_dotenv
from fastapi import HTTPException

load_dotenv()

_client: Optional[Groq] = None

MODEL = "llama-3.3-70b-versatile"
FALLBACK_MODEL = "llama-3.1-8b-instant"


def load_llm() -> Groq:
    global _client
    if _client is None:
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise ValueError("GROQ_API_KEY is not set in .env")
        _client = Groq(api_key=api_key)
    return _client


def build_rag_prompt(query: str, retrieved_chunks: list) -> str:
    context_parts = []
    for i, chunk in enumerate(retrieved_chunks, start=1):
        context_parts.append(f"Chunk {i} (source: {chunk['source']}):\n{chunk['text']}")
    context = "\n\n".join(context_parts)
    return f"Question: {query}\n\nContext:\n{context}"


def generate_answer(query: str, retrieved_chunks: list) -> str:
    client = load_llm()

    system_prompt = (
        "You are an AI Vehicle Fault Diagnosis Assistant. "
        "Answer ONLY using the supplied context. "
        "If the answer cannot be found in the context, say: "
        "'I could not find this information in the uploaded documents.' "
        "Do not hallucinate."
    )

    user_prompt = build_rag_prompt(query, retrieved_chunks)

    try:
        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ]
        )
        return response.choices[0].message.content

    except Exception:
        try:
            response = client.chat.completions.create(
                model=FALLBACK_MODEL,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ]
            )
            return response.choices[0].message.content
        except Exception as e:
            raise HTTPException(status_code=503, detail=f"Groq API unavailable: {str(e)}")


def generate_diagnosis(query: str, retrieved_chunks: list) -> dict:
    client = load_llm()

    system_prompt = (
        "You are an expert AI Vehicle Fault Diagnosis Assistant. "
        "You will be given a vehicle problem description and relevant context from maintenance manuals. "
        "Analyze the problem and respond ONLY with a valid JSON object in this exact format:\n"
        "{\n"
        '  "diagnosis": "brief diagnosis summary",\n'
        '  "possible_causes": ["cause 1", "cause 2", "cause 3"],\n'
        '  "recommended_checks": ["check 1", "check 2", "check 3"],\n'
        '  "confidence": "High | Medium | Low"\n'
        "}\n"
        "Base your answer ONLY on the provided context. "
        "If the context does not contain enough information, still return valid JSON "
        "with confidence set to 'Low' and note the limitation in the diagnosis field. "
        "Do not hallucinate. Do not return anything outside the JSON object."
    )

    context_parts = []
    for i, chunk in enumerate(retrieved_chunks, start=1):
        context_parts.append(f"Chunk {i} (source: {chunk['source']}):\n{chunk['text']}")
    context = "\n\n".join(context_parts)

    user_prompt = f"Vehicle Problem: {query}\n\nContext from manuals:\n{context}"

    def call_groq(model: str) -> str:
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ]
        )
        return response.choices[0].message.content

    try:
        raw = call_groq(MODEL)
    except Exception:
        try:
            raw = call_groq(FALLBACK_MODEL)
        except Exception as e:
            raise HTTPException(status_code=503, detail=f"Groq API unavailable: {str(e)}")

    try:
        cleaned = raw.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("```")[1]
            if cleaned.startswith("json"):
                cleaned = cleaned[4:]
        return json.loads(cleaned.strip())
    except Exception:
        raise HTTPException(status_code=500, detail=f"LLM returned invalid JSON: {raw}")


def stream_diagnosis(query: str, retrieved_chunks: list):
    client = load_llm()

    system_prompt = (
        "You are an expert AI Vehicle Fault Diagnosis Assistant. "
        "Analyze the vehicle problem using ONLY the provided context from maintenance manuals. "
        "Structure your response clearly with these sections:\n\n"
        "**Diagnosis**\n"
        "A clear summary of what the problem likely is.\n\n"
        "**Possible Causes**\n"
        "- Cause 1\n"
        "- Cause 2\n"
        "- Cause 3\n\n"
        "**Recommended Checks**\n"
        "- Check 1\n"
        "- Check 2\n"
        "- Check 3\n\n"
        "**Confidence:** High / Medium / Low\n\n"
        "If the context does not contain enough information, say so clearly. "
        "Do not hallucinate. Base everything strictly on the provided context."
    )

    context_parts = []
    for i, chunk in enumerate(retrieved_chunks, start=1):
        context_parts.append(f"Chunk {i} (source: {chunk['source']}):\n{chunk['text']}")
    context = "\n\n".join(context_parts)

    user_prompt = f"Vehicle Problem: {query}\n\nContext from manuals:\n{context}"

    try:
        stream = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            stream=True
        )
        for chunk in stream:
            delta = chunk.choices[0].delta.content
            if delta:
                yield delta
    except Exception:
        try:
            stream = client.chat.completions.create(
                model=FALLBACK_MODEL,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                stream=True
            )
            for chunk in stream:
                delta = chunk.choices[0].delta.content
                if delta:
                    yield delta
        except Exception as e:
            raise HTTPException(status_code=503, detail=f"Groq API unavailable: {str(e)}")