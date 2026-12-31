#  VehicleAI — AI-Powered Vehicle Manual Intelligence

VehicleAI is an end-to-end Retrieval-Augmented Generation (RAG) platform that enables users to upload vehicle service manuals and interact with them using natural language.

Instead of relying on a language model's internal knowledge, VehicleAI grounds every response in the uploaded documentation, significantly reducing hallucinations while providing reliable maintenance and diagnostic assistance.

---

# Features

- Upload PDF, DOC, and DOCX vehicle service manuals
- Automatic document parsing and preprocessing
- Intelligent text chunking
- Semantic search using Sentence Transformers
- ChromaDB vector database
- AI-powered chatbot grounded in uploaded manuals
- Structured vehicle fault diagnosis
- Document management (view/delete)
- Modern Next.js frontend
- FastAPI backend


---

# System Architecture

```mermaid
flowchart TD
    A[Vehicle Manual<br/>PDF / DOC / DOCX]
    B[Document Parser]
    C[Text Chunker]
    D[SentenceTransformer Embeddings]
    E[ChromaDB Vector Store]
    F[Semantic Search]
    G[Fault Diagnosis]
    H[Groq Llama 3]
    I[Grounded AI Response]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    E --> G
    F --> H
    G --> H
    H --> I
```

# Technology Stack

## Frontend

- Next.js 15
- React
- TypeScript
- TailwindCSS
- Axios
- Lucide Icons
- Sonner Toasts

---

## Backend

- FastAPI
- Uvicorn
- Pydantic
- Python

---

## AI / RAG Stack

- SentenceTransformers
  - all-MiniLM-L6-v2
- ChromaDB
- Groq API
- Llama 3

---

## Document Processing

- PyPDF
- python-docx

---

# Retrieval-Augmented Generation Pipeline

## Step 1 — Upload

Users upload one or more vehicle manuals.

Supported formats:

- PDF
- DOC
- DOCX

Metadata such as

- Make
- Model
- Year

is stored alongside the document.

---

## Step 2 — Parsing

The backend extracts raw text from every uploaded document.

PDF files are parsed using PyPDF.

DOCX files are parsed using python-docx.

---

## Step 3 — Chunking

Large manuals cannot be embedded directly.

VehicleAI splits each manual into smaller overlapping chunks.

Each chunk preserves local context while remaining small enough for embedding.

Example:

```
Manual
│
├── Chunk 1
├── Chunk 2
├── Chunk 3
├── Chunk 4
└── ...
```

---

## Step 4 — Embedding

Each chunk is converted into a dense semantic vector using

SentenceTransformers

Model:

```
all-MiniLM-L6-v2
```

These embeddings capture semantic meaning instead of simple keywords.

---

## Step 5 — Vector Database

Every embedding is stored inside ChromaDB together with

- chunk text
- filename
- chunk index
- vehicle metadata

This enables fast semantic retrieval.

---

## Step 6 — Semantic Search

When the user asks a question

Example

```
Why is my Camry making a knocking sound?
```

the same embedding model converts the query into a vector.

ChromaDB returns the most relevant manual chunks based on vector similarity.

---

## Step 7 — LLM Generation

The retrieved chunks are injected into the prompt.

Groq Llama receives

- system prompt
- retrieved manual excerpts
- conversation history

and generates an answer **strictly grounded** in the uploaded manuals.

If the answer is unavailable inside the manuals, the assistant explicitly states that it cannot determine the answer instead of hallucinating.

---

# Project Structure

```
backend/
│
├── app/
│   ├── api/
│   │    ├── upload.py
│   │    ├── search.py
│   │    ├── diagnose.py
│   │    ├── assistant.py
│   │    └── documents.py
│   │
│   ├── services/
│   │    ├── document_parser.py
│   │    ├── text_chunker.py
│   │    ├── embedding_service.py
│   │    ├── vector_store.py
│   │    ├── llm_service.py
│   │    ├── chat_service.py
│   │    └── document_store.py
│   │
│   ├── models/
│   └── main.py
│
frontend/
│
├── app/
├── components/
├── hooks/
├── lib/
├── services/
└── types/
```

---

# API Endpoints

| Method | Endpoint | Description |
|---------|----------|-------------|
| POST | `/upload` | Upload manuals |
| POST | `/search` | Semantic document search |
| POST | `/assistant/chat` | AI chat assistant |
| POST | `/diagnose` | Structured fault diagnosis |
| POST | `/diagnose/stream` | Streaming diagnosis |
| GET | `/documents` | List uploaded manuals |
| DELETE | `/documents/{id}` | Delete manual |
| GET | `/health` | Health check |

Swagger UI:

```
http://localhost:8000/docs
```

---

# Running the Project

## Backend

```bash
cd backend

python -m venv venv

venv\Scripts\activate

pip install -r requirements.txt

uvicorn app.main:app --reload
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

---

## Environment Variables

Backend

```
GROQ_API_KEY=YOUR_KEY
HF_TOKEN=YOUR_TOKEN
```

Frontend

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

# Future Improvements

- Streaming chatbot responses
- OCR support for scanned manuals
- Hybrid BM25 + Vector Retrieval
- Cross-document reasoning
- User authentication
- Multi-vehicle workspaces
- Chat history persistence
- Image-based fault diagnosis
- Voice assistant integration
- Mobile-responsive dashboard

---

# Author

**Anshula Salwan**

B.Tech, Thapar Institute of Engineering & Technology

GitHub: https://github.com/anshuliii