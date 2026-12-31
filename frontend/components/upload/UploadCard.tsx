"use client";

import { useState, useRef, useCallback } from "react";
import { Upload, FileText, FileType, X, Plus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { MetadataForm } from "./MetadataForm";
import { UploadMetadata } from "@/types";

type QueuedFile = {
  id: string;
  file: File;
  name: string;
  size: string;
  type: "pdf" | "docx" | "doc";
};

type UploadingFile = {
  id: string;
  filename: string;
  progress: number;
};

type Props = {
  onUpload: (files: File[], metadata: UploadMetadata) => Promise<void>;
  uploading: UploadingFile[];
};

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileType(name: string): "pdf" | "docx" | "doc" {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "pdf";
  if (ext === "docx") return "docx";
  return "doc";
}

const ACCEPTED = [".pdf", ".doc", ".docx"];

export function UploadCard({ onUpload, uploading }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [queued, setQueued] = useState<QueuedFile[]>([]);
  const [metadata, setMetadata] = useState<UploadMetadata>({
    vehicle_make: "",
    vehicle_model: "",
    vehicle_year: "",
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const isUploading = uploading.length > 0;

  const addFiles = useCallback((incoming: FileList | File[]) => {
    const arr = Array.from(incoming);
    const valid = arr.filter((f) => {
      const ext = "." + f.name.split(".").pop()?.toLowerCase();
      return ACCEPTED.includes(ext);
    });
    const entries: QueuedFile[] = valid.map((f) => ({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      file: f,
      name: f.name,
      size: formatBytes(f.size),
      type: getFileType(f.name),
    }));
    setQueued((prev) => [...prev, ...entries]);
  }, []);

  const removeFile = (id: string) => {
    setQueued((prev) => prev.filter((f) => f.id !== id));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(e.target.files);
    e.target.value = "";
  };

  const canSubmit =
    queued.length > 0 &&
    metadata.vehicle_make.trim() !== "" &&
    metadata.vehicle_model.trim() !== "" &&
    metadata.vehicle_year.trim() !== "" &&
    !isUploading;

  const handleUpload = async () => {
    if (!canSubmit) return;
    await onUpload(queued.map((q) => q.file), metadata);
    setQueued([]);
    setMetadata({ vehicle_make: "", vehicle_model: "", vehicle_year: "" });
  };

  return (
    <div className="rounded-xl border border-[hsl(var(--border))] bg-white overflow-hidden">
      {/* Card header */}
      <div className="px-5 py-4 border-b border-[hsl(var(--border))]">
        <h2 className="text-sm font-semibold text-[hsl(var(--foreground))]">
          Upload Vehicle Manuals
        </h2>
        <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
          Supported formats: PDF, DOC, DOCX — up to 50 MB per file
        </p>
      </div>

      <div className="p-5 space-y-4">
        {/* Drop zone */}
        <label
          htmlFor="file-upload"
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "relative flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed py-10 transition-colors duration-150",
            isUploading
              ? "cursor-not-allowed opacity-60 border-[hsl(var(--border))]"
              : "cursor-pointer",
            !isUploading && isDragging
              ? "border-blue-500 bg-blue-50"
              : !isUploading
              ? "border-[hsl(var(--border))] bg-[hsl(var(--muted))] hover:border-blue-400 hover:bg-blue-50/40"
              : ""
          )}
        >
          <input
            id="file-upload"
            ref={inputRef}
            type="file"
            accept={ACCEPTED.join(",")}
            multiple
            className="hidden"
            onChange={handleInputChange}
            disabled={isUploading}
          />

          <div className={cn(
            "flex items-center justify-center w-10 h-10 rounded-full transition-colors",
            isDragging ? "bg-blue-100" : "bg-[hsl(var(--secondary))]"
          )}>
            <Upload className={cn(
              "w-4 h-4 transition-colors",
              isDragging ? "text-blue-600" : "text-[hsl(var(--muted-foreground))]"
            )} />
          </div>

          <div className="text-center">
            <p className="text-sm font-medium text-[hsl(var(--foreground))]">
              Drop files here or{" "}
              <span className="text-blue-600 hover:text-blue-700">browse</span>
            </p>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
              PDF, DOC, DOCX supported — multiple files allowed
            </p>
          </div>

          <div className="flex items-center gap-2">
            {["PDF", "DOC", "DOCX"].map((fmt) => (
              <span
                key={fmt}
                className="px-2 py-0.5 text-[10px] font-semibold rounded border border-[hsl(var(--border))] bg-white text-[hsl(var(--muted-foreground))] uppercase tracking-wide"
              >
                {fmt}
              </span>
            ))}
          </div>
        </label>

        {/* Queued files */}
        {queued.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">
              Queued ({queued.length})
            </p>
            {queued.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--muted))]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex items-center justify-center w-7 h-7 rounded-md bg-white border border-[hsl(var(--border))] shrink-0">
                    {file.type === "pdf" ? (
                      <FileType className="w-3.5 h-3.5 text-red-500" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 text-blue-500" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[hsl(var(--foreground))] truncate">
                      {file.name}
                    </p>
                    <p className="text-[10px] text-[hsl(var(--muted-foreground))]">
                      {file.size}
                    </p>
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); removeFile(file.id); }}
                  disabled={isUploading}
                  className="ml-2 p-1 rounded-md hover:bg-[hsl(var(--secondary))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors shrink-0 disabled:opacity-40"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Upload progress */}
        {isUploading && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">
              Uploading ({uploading.length})
            </p>
            {uploading.map((u) => (
              <div key={u.id} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-[hsl(var(--foreground))] truncate max-w-[260px]">
                    {u.filename}
                  </p>
                  <span className="text-[10px] text-[hsl(var(--muted-foreground))] font-mono shrink-0 ml-2">
                    {u.progress}%
                  </span>
                </div>
                <div className="h-1 w-full rounded-full bg-[hsl(var(--muted))] overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all duration-200"
                    style={{ width: `${u.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Metadata form */}
        <MetadataForm
          value={metadata}
          onChange={setMetadata}
          disabled={isUploading}
        />

        {/* Upload button */}
        <button
          onClick={handleUpload}
          disabled={!canSubmit}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Uploading…
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              Upload Manuals
            </>
          )}
        </button>
      </div>
    </div>
  );
}