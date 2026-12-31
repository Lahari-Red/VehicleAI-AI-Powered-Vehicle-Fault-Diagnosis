import { apiClient } from "./client";
import { ChatApiMessage, ChatResponse } from "@/types";

/** POST /assistant/chat */
export async function sendChatMessage(
  messages: ChatApiMessage[]
): Promise<ChatResponse> {
  const res = await apiClient.post<ChatResponse>("/assistant/chat", {
    messages,
  });
  return res.data;
}