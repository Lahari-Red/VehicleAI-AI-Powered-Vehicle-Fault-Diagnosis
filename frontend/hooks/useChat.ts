"use client";

import { useState, useCallback } from "react";
import { toast } from "sonner";
import { ChatMessage, ChatApiMessage } from "@/types";
import { sendChatMessage } from "@/lib/api/chat";

function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

type UseChatReturn = {
  messages: ChatMessage[];
  isSending: boolean;
  sendMessage: (content: string) => Promise<void>;
  clearConversation: () => void;
};

export function useChat(): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed || isSending) return;

      const userMessage: ChatMessage = {
        id: generateId(),
        role: "user",
        content: trimmed,
        timestamp: new Date().toISOString(),
      };

      // Build the full history INCLUDING the new message, since this is a
      // stateless backend — every request must carry the complete conversation.
      const nextMessages = [...messages, userMessage];
      setMessages(nextMessages);
      setIsSending(true);

      try {
        const apiMessages: ChatApiMessage[] = nextMessages.map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const response = await sendChatMessage(apiMessages);

        const assistantMessage: ChatMessage = {
          id: generateId(),
          role: "assistant",
          content: response.reply,
          referenced_documents: response.referenced_documents,
          confidence: response.confidence,
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantMessage]);
      } catch (err) {
        toast.error("Failed to get a response", {
          description: "Could not reach the assistant. Is the backend running?",
        });
        // Roll back the optimistic user message's "pending" state isn't needed
        // since we don't show a pending indicator on the user bubble itself,
        // but we do need to stop the loading state so the input unblocks.
      } finally {
        setIsSending(false);
      }
    },
    [messages, isSending]
  );

  const clearConversation = useCallback(() => {
    setMessages([]);
  }, []);

  return { messages, isSending, sendMessage, clearConversation };
}