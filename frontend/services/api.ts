import axios from "axios";
import { DiagnosisResult, UploadedDocument, UploadResponse } from "@/types";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

export async function uploadDocuments(
  files: File[],
  metadata?: {
    vehicle_make?: string;
    vehicle_model?: string;
    vehicle_year?: string;
  }
): Promise<UploadResponse> {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));
  if (metadata?.vehicle_make) formData.append("vehicle_make", metadata.vehicle_make);
  if (metadata?.vehicle_model) formData.append("vehicle_model", metadata.vehicle_model);
  if (metadata?.vehicle_year) formData.append("vehicle_year", metadata.vehicle_year);

  const response = await api.post<UploadResponse>("/upload", formData);
  return response.data;
}

export async function fetchDocuments(): Promise<UploadedDocument[]> {
  const response = await api.get<UploadedDocument[]>("/documents");
  return response.data;
}

export async function deleteDocument(documentId: string): Promise<void> {
  await api.delete(`/documents/${documentId}`);
}

export async function diagnose(query: string): Promise<DiagnosisResult> {
  const response = await api.post<DiagnosisResult>("/diagnose", { query });
  return response.data;
}