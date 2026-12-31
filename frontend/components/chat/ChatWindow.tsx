"use client";

import { useEffect, useRef } from "react";
import { MessageSquare } from "lucide-react";
import { ChatMessage as ChatMessageType } from "@/types";
import { ChatMessage } from "./ChatMessage";
import { TypingIndicator } from "./TypingIndicator";

type Props = {
  messages: ChatMessageType[];
  isSending: boolean;
};

export function ChatWindow({ messages, isSending }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isSending]);

  if (messages.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-200">
            <MessageSquare className="h-5 w-5 text-slate-500" />
          </div>

          <h2 className="text-sm font-semibold">
            Ask about your vehicle
          </h2>

          <p className="mt-2 text-sm text-slate-500 max-w-sm">
            I'll answer using your uploaded manuals. Ask about
            symptoms, maintenance procedures or fault diagnosis.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      {messages.map((message) => (
        <ChatMessage
          key={message.id}
          message={message}
        />
      ))}

      {isSending && <TypingIndicator />}

      <div ref={bottomRef} />
    </div>
  );
}