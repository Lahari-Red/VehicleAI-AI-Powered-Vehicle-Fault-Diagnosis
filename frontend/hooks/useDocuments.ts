"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { VehicleManual, UploadMetadata } from "@/types";
import {
  listDocuments,
  uploadDocument,
  deleteDocument,
} from "@/lib/api/documents";

type UploadingFile = {
  id: string;
  filename: string;
  progress: number;
};

type UseDocumentsReturn = {
  documents: VehicleManual[];
  uploading: UploadingFile[];
  loading: boolean;
  upload: (files: File[], metadata: UploadMetadata) => Promise<void>;
  remove: (documentId: string) => Promise<void>;
  refresh: () => Promise<void>;
};

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function useDocuments(): UseDocumentsReturn {
  const [documents, setDocuments] = useState<VehicleManual[]>([]);
  const [uploading, setUploading] = useState<UploadingFile[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const data = await listDocuments();
      setDocuments(data);
    } catch {
      toast.error("Failed to load documents", {
        description: "Could not reach the backend. Is FastAPI running?",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const upload = useCallback(
    async (files: File[], metadata: UploadMetadata) => {
      const entries: UploadingFile[] = files.map((f) => ({
        id: generateId(),
        filename: f.name,
        progress: 0,
      }));
      setUploading(entries);

      const results = await Promise.allSettled(
        files.map((file, i) =>
          uploadDocument(file, metadata, (percent) => {
            setUploading((prev) =>
              prev.map((u, idx) => (idx === i ? { ...u, progress: percent } : u))
            );
          })
        )
      );

      setUploading([]);

      const succeeded: VehicleManual[] = [];
      let failCount = 0;

      results.forEach((result, i) => {
        if (result.status === "fulfilled") {
          succeeded.push(result.value);
          toast.success(`${files[i].name} uploaded`, {
            description: "Document indexed and ready.",
          });
        } else {
          failCount++;
          toast.error(`Failed to upload ${files[i].name}`, {
            description: "Check the file format and try again.",
          });
        }
      });

      if (succeeded.length > 0) {
        setDocuments((prev) => [...prev, ...succeeded]);
      }

      if (failCount > 0 && succeeded.length === 0) {
        return;
      }
    },
    []
  );

  const remove = useCallback(async (documentId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== documentId));

    try {
      await deleteDocument(documentId);
      toast.success("Manual deleted", {
        description: "Document removed from knowledge base.",
      });
    } catch {
      toast.error("Failed to delete document", {
        description: "The document may still exist. Refreshing list.",
      });
      await refresh();
    }
  }, [refresh]);

  return { documents, uploading, loading, upload, remove, refresh };
}