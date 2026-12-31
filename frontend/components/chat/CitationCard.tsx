import { FileText } from "lucide-react";
import { ChatReferencedDocument } from "@/types";

type Props = {
  documents: ChatReferencedDocument[];
};

export function CitationCard({ documents }: Props) {
  if (documents.length === 0) return null;

  // Dedupe by source filename, keep best (lowest distance) score per source
  const bySource = new Map<string, ChatReferencedDocument>();
  for (const doc of documents) {
    const existing = bySource.get(doc.source);
    if (!existing || doc.relevance_score < existing.relevance_score) {
      bySource.set(doc.source, doc);
    }
  }
  const unique = Array.from(bySource.values());

  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {unique.map((doc) => (
        <div
          key={doc.source}
          className="flex items-center gap-1.5 px-2 py-1 rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--muted))] text-[10px] text-[hsl(var(--muted-foreground))]"
        >
          <FileText className="w-3 h-3 shrink-0" />
          <span className="truncate max-w-[180px] font-medium">{doc.source}</span>
        </div>
      ))}
    </div>
  );
}