"use client";

import { Header } from "@/components/header/Header";
import { UploadCard } from "@/components/upload/UploadCard";
import { ManualList } from "@/components/documents/ManualList";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { ChatInput } from "@/components/chat/ChatInput";

import { useDocuments } from "@/hooks/useDocuments";
import { useChat } from "@/hooks/useChat";

export default function Home() {
  const { documents, uploading, loading, upload, remove } = useDocuments();
  const { messages, isSending, sendMessage, clearConversation } = useChat();

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden bg-slate-50">
      <Header />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left Panel */}
        <aside className="w-[320px] shrink-0 overflow-y-auto border-r border-slate-200 bg-slate-100/70">
          <div className="p-5 space-y-5">
            <UploadCard
              onUpload={upload}
              uploading={uploading}
            />

            <ManualList
              manuals={documents}
              loading={loading}
              onDelete={remove}
            />
          </div>
        </aside>

        {/* Chat */}
        <main className="flex flex-col flex-1 min-h-0 overflow-hidden bg-slate-50">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-8 py-5 shadow-sm shrink-0">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                AI Assistant
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Grounded in your uploaded manuals. Ask about faults,
                diagnostics, repair procedures, maintenance schedules and more.
              </p>
            </div>

            {messages.length > 0 && (
              <button
                onClick={clearConversation}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
              >
                Clear Chat
              </button>
            )}
          </div>

          {/* Scrollable Chat */}
          <div className="flex-1 min-h-0 overflow-hidden">
            <ChatWindow
              messages={messages}
              isSending={isSending}
            />
          </div>

          {/* Input */}
          <div className="shrink-0 border-t border-slate-200 bg-white px-8 py-5">
            <ChatInput
              onSend={sendMessage}
              disabled={isSending}
            />
          </div>
        </main>
      </div>
    </div>
  );
}