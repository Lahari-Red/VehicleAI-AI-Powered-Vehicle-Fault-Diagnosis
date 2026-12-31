// ─── Existing types (unchanged) ───────────────────────────────────────────────

export type VehicleManual = {
  id: string;
  filename: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: string;
  uploaded_at: string;
  chunk_count: number;
  status: "ready" | "processing" | "error";
};

export type ActivityItem = {
  id: string;
  type: "upload" | "diagnosis" | "delete" | "search";
  label: string;
  meta: string;
  timestamp: string;
};

export type SystemStat = {
  label: string;
  value: string | number;
  sub?: string;
  status?: "ok" | "warn" | "error";
};

// ─── API response shapes (backend → frontend mapping) ─────────────────────────

/** Raw shape returned by GET /documents from FastAPI */
export type ApiDocument = {
  document_id: string;
  filename: string;
  saved_filename: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: string;
  upload_timestamp: string;
  chunk_count?: number;
};

// ─── Upload ───────────────────────────────────────────────────────────────────

export type UploadMetadata = {
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: string;
};

// ─── Diagnosis ────────────────────────────────────────────────────────────────

export type DiagnoseRequest = {
  query: string;
  vehicle_make?: string;
  vehicle_model?: string;
  vehicle_year?: string;
};

export type DiagnoseResponse = {
  diagnosis: string;
  possible_causes: string[];
  recommended_checks: string[];
  confidence: number;
  referenced_manuals: string[];
};

// ─── Chat / Assistant ───────────────────────────────────────────────────────────

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  referenced_documents?: ChatReferencedDocument[];
  confidence?: "High" | "Medium" | "Low";
  timestamp: string;
};

export type ChatReferencedDocument = {
  source: string;
  chunk_index: number;
  relevance_score: number;
};

/** What gets sent to POST /assistant/chat — backend only needs role + content */
export type ChatApiMessage = {
  role: ChatRole;
  content: string;
};

export type ChatRequest = {
  messages: ChatApiMessage[];
};

export type ChatResponse = {
  reply: string;
  confidence: "High" | "Medium" | "Low";
  referenced_documents: ChatReferencedDocument[];
};