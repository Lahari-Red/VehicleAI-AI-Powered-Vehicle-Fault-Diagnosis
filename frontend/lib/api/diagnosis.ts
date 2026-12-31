import { apiClient } from "./client";
import { DiagnoseRequest, DiagnoseResponse } from "@/types";

/** POST /diagnose */
export async function diagnose(
  request: DiagnoseRequest
): Promise<DiagnoseResponse> {
  const res = await apiClient.post<DiagnoseResponse>("/diagnose", request);
  return res.data;
}