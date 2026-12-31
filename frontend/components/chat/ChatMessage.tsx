import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatMessage as ChatMessageType } from "@/types";
import { CitationCard } from "./CitationCard";

type Props = {
  message: ChatMessageType;
};

const CONFIDENCE_STYLES = {
  High: "text-emerald-600 bg-emerald-50 border-emerald-200",
  Medium: "text-amber-600 bg-amber-50 border-amber-200",
  Low: "text-red-600 bg-red-50 border-red-200",
};

export function ChatMessage({ message }: Props) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex gap-3 px-4 py-3", isUser ? "flex-row-reverse" : "flex-row")}>
      <div
        className={cn(
          "flex items-center justify-center w-7 h-7 rounded-full shrink-0",
          isUser ? "bg-blue-600" : "bg-[hsl(var(--secondary))] border border-[hsl(var(--border))]"
        )}
      >
        {isUser ? (
          <User className="w-3.5 h-3.5 text-white" />
        ) : (
          <Bot className="w-3.5 h-3.5 text-[hsl(var(--muted-foreground))]" />
        )}
      </div>

      <div className={cn("flex flex-col max-w-[75%]", isUser ? "items-end" : "items-start")}>
        <div
          className={cn(
            "px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap",
            isUser
              ? "bg-blue-600 text-white rounded-tr-sm"
              : "bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] rounded-tl-sm"
          )}
        >
          {message.content}
        </div>

        {!isUser && message.confidence && (
          <span
            className={cn(
              "mt-1.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full border",
              CONFIDENCE_STYLES[message.confidence]
            )}
          >
            {message.confidence} confidence
          </span>
        )}

        {!isUser && message.referenced_documents && (
          <CitationCard documents={message.referenced_documents} />
        )}
      </div>
    </div>
  );
}