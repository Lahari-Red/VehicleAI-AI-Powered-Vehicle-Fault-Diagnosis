import { apiClient } from "./client";
import { ApiDocument, UploadMetadata, VehicleManual } from "@/types";

/** Map raw backend shape → VehicleManual used throughout the UI */
function mapDocument(doc: ApiDocument): VehicleManual {
  return {
    id: doc.document_id,
    filename: doc.filename,
    vehicle_make: doc.vehicle_make,
    vehicle_model: doc.vehicle_model,
    vehicle_year: doc.vehicle_year,
    uploaded_at: doc.upload_timestamp,
    chunk_count: doc.chunk_count ?? 0,
    status: "ready",
  };
}

/** GET /documents — backend returns plain array [] */
export async function listDocuments(): Promise<VehicleManual[]> {
  const res = await apiClient.get<ApiDocument[]>("/documents");
  return res.data.map(mapDocument);
}

/** POST /upload — single file with progress callback.
 * Backend expects form field "files" (plural) and returns
 * { uploaded_files: [...] } with a different key shape than GET /documents,
 * so we map it separately here instead of reusing mapDocument().
 */
export async function uploadDocument(
  file: File,
  metadata: UploadMetadata,
  onProgress?: (percent: number) => void
): Promise<VehicleManual> {
  const form = new FormData();
  form.append("files", file);
  form.append("vehicle_make", metadata.vehicle_make);
  form.append("vehicle_model", metadata.vehicle_model);
  form.append("vehicle_year", metadata.vehicle_year);

  type UploadedFileResponse = {
    document_id: string;
    original_filename: string;
    vehicle_make: string;
    vehicle_model: string;
    vehicle_year: string;
    upload_timestamp: string;
    total_stored_in_chromadb: number;
  };

  const res = await apiClient.post<{ uploaded_files: UploadedFileResponse[] }>(
    "/upload",
    form,
    {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (event) => {
        if (onProgress && event.total) {
          onProgress(Math.round((event.loaded * 100) / event.total));
        }
      },
    }
  );

  const uploaded = res.data.uploaded_files[0];

  return {
    id: uploaded.document_id,
    filename: uploaded.original_filename,
    vehicle_make: uploaded.vehicle_make,
    vehicle_model: uploaded.vehicle_model,
    vehicle_year: uploaded.vehicle_year,
    uploaded_at: uploaded.upload_timestamp,
    chunk_count: uploaded.total_stored_in_chromadb,
    status: "ready",
  };
}

/** DELETE /documents/{document_id} */
export async function deleteDocument(documentId: string): Promise<void> {
  await apiClient.delete(`/documents/${documentId}`);
}