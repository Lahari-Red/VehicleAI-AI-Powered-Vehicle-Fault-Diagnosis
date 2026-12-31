import { VehicleManual, ActivityItem, SystemStat } from "@/types";

export const MOCK_MANUALS: VehicleManual[] = [
  {
    id: "doc_001",
    filename: "Toyota_Camry_2022_Service_Manual.pdf",
    vehicle_make: "Toyota",
    vehicle_model: "Camry",
    vehicle_year: "2022",
    uploaded_at: "2024-06-28T10:14:00Z",
    chunk_count: 342,
    status: "ready",
  },
  {
    id: "doc_002",
    filename: "Honda_Civic_2021_Workshop.pdf",
    vehicle_make: "Honda",
    vehicle_model: "Civic",
    vehicle_year: "2021",
    uploaded_at: "2024-06-27T15:42:00Z",
    chunk_count: 289,
    status: "ready",
  },
  {
    id: "doc_003",
    filename: "BMW_3Series_2020_Repair.docx",
    vehicle_make: "BMW",
    vehicle_model: "3 Series",
    vehicle_year: "2020",
    uploaded_at: "2024-06-26T09:03:00Z",
    chunk_count: 0,
    status: "processing",
  },
];

export const MOCK_ACTIVITY: ActivityItem[] = [
  {
    id: "act_001",
    type: "upload",
    label: "Toyota Camry 2022 manual uploaded",
    meta: "342 chunks indexed",
    timestamp: "10 min ago",
  },
  {
    id: "act_002",
    type: "diagnosis",
    label: "Fault diagnosis — Honda Civic",
    meta: "Engine misfiring on cold start",
    timestamp: "1 hr ago",
  },
  {
    id: "act_003",
    type: "upload",
    label: "BMW 3 Series manual processing",
    meta: "Embedding in progress",
    timestamp: "2 hr ago",
  },
  {
    id: "act_004",
    type: "search",
    label: "Searched — brake fluid specification",
    meta: "3 chunks matched",
    timestamp: "Yesterday",
  },
  {
    id: "act_005",
    type: "diagnosis",
    label: "Fault diagnosis — Toyota Camry",
    meta: "ABS warning light investigation",
    timestamp: "Yesterday",
  },
];

export const MOCK_STATS: SystemStat[] = [
  { label: "Documents", value: 3, sub: "2 ready · 1 processing", status: "ok" },
  { label: "Vector DB", value: "631", sub: "chunks indexed", status: "ok" },
  { label: "Backend", value: "Online", sub: "FastAPI · localhost:8000", status: "ok" },
  { label: "LLM", value: "Groq", sub: "llama3-8b-8192", status: "ok" },
];