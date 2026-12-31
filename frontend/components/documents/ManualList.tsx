"use client";

import { FileText, Trash2, CheckCircle, Clock, AlertCircle, Loader2 } from "lucide-react";
import { VehicleManual } from "@/types";
import { cn } from "@/lib/utils";

type Props = {
  manuals: VehicleManual[];
  loading?: boolean;
  onDelete: (id: string) => Promise<void>;
};

const STATUS_CONFIG = {
  ready: {
    icon: CheckCircle,
    label: "Ready",
    className: "text-emerald-600 bg-emerald-50 border-emerald-200",
  },
  processing: {
    icon: Clock,
    label: "Processing",
    className: "text-amber-600 bg-amber-50 border-amber-200",
  },
  error: {
    icon: AlertCircle,
    label: "Error",
    className: "text-red-600 bg-red-50 border-red-200",
  },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function SkeletonRow() {
  return (
    <div className="flex items-center justify-between px-5 py-3.5 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[hsl(var(--muted))]" />
        <div className="space-y-1.5">
          <div className="w-48 h-2.5 rounded bg-[hsl(var(--muted))]" />
          <div className="w-28 h-2 rounded bg-[hsl(var(--muted))]" />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="w-14 h-2 rounded bg-[hsl(var(--muted))]" />
        <div className="w-16 h-5 rounded-full bg-[hsl(var(--muted))]" />
        <div className="w-20 h-2 rounded bg-[hsl(var(--muted))]" />
      </div>
    </div>
  );
}

export function ManualList({ manuals, loading = false, onDelete }: Props) {
  if (loading) {
    return (
      <div className="rounded-xl border border-[hsl(var(--border))] bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-[hsl(var(--border))]">
          <div className="w-32 h-3 rounded bg-[hsl(var(--muted))] animate-pulse" />
          <div className="w-48 h-2.5 rounded bg-[hsl(var(--muted))] animate-pulse mt-2" />
        </div>
        <div className="divide-y divide-[hsl(var(--border))]">
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </div>
      </div>
    );
  }

  if (manuals.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[hsl(var(--border))] bg-white px-6 py-12 text-center">
        <FileText className="mx-auto w-8 h-8 text-[hsl(var(--muted-foreground))] opacity-40 mb-3" />
        <p className="text-sm font-medium text-[hsl(var(--foreground))]">
          No manuals uploaded yet
        </p>
        <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
          Upload a service manual above to get started
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[hsl(var(--border))] bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-[hsl(var(--border))] flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[hsl(var(--foreground))]">
            Uploaded Manuals
          </h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
            {manuals.length} document{manuals.length !== 1 ? "s" : ""} in knowledge base
          </p>
        </div>
      </div>

      <div className="divide-y divide-[hsl(var(--border))]">
        {manuals.map((manual) => {
          const status = STATUS_CONFIG[manual.status];
          const StatusIcon = status.icon;

          return (
            <div
              key={manual.id}
              className="flex items-center justify-between px-5 py-3.5 hover:bg-[hsl(var(--muted))] transition-colors group"
            >
              {/* Left — icon + name */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--muted))] shrink-0">
                  <FileText className="w-3.5 h-3.5 text-[hsl(var(--muted-foreground))]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[hsl(var(--foreground))] truncate max-w-[220px]">
                    {manual.filename}
                  </p>
                  <p className="text-[10px] text-[hsl(var(--muted-foreground))] mt-0.5 font-mono">
                    {manual.vehicle_make} {manual.vehicle_model} · {manual.vehicle_year}
                  </p>
                </div>
              </div>

              {/* Right — status + chunks + date + delete */}
              <div className="flex items-center gap-3 shrink-0 ml-4">
                {manual.chunk_count > 0 && (
                  <span className="hidden sm:block text-[10px] font-mono text-[hsl(var(--muted-foreground))]">
                    {manual.chunk_count} chunks
                  </span>
                )}

                <span className={cn(
                  "hidden sm:flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border",
                  status.className
                )}>
                  <StatusIcon className="w-2.5 h-2.5" />
                  {status.label}
                </span>

                <span className="hidden md:block text-[10px] text-[hsl(var(--muted-foreground))]">
                  {formatDate(manual.uploaded_at)}
                </span>

                <button
                  onClick={() => onDelete(manual.id)}
                  className="p-1.5 rounded-md text-[hsl(var(--muted-foreground))] hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}