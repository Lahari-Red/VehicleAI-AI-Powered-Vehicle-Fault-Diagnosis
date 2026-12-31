"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { UploadMetadata } from "@/types";

const MAKES = ["Tata", "Toyota", "Honda", "Ford", "BMW", "Mercedes-Benz", "Volkswagen", "Hyundai", "Kia", "Mahindra", "Maruti Suzuki"];
const YEARS = Array.from({ length: 30 }, (_, i) => String(2024 - i));

type Props = {
  value: UploadMetadata;
  onChange: (value: UploadMetadata) => void;
  disabled?: boolean;
};

export function MetadataForm({ value, onChange, disabled = false }: Props) {
  const set = (key: keyof UploadMetadata, val: string) =>
    onChange({ ...value, [key]: val });

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="h-px flex-1 bg-[hsl(var(--border))]" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-[hsl(var(--muted-foreground))]">
          Vehicle Details
        </p>
        <div className="h-px flex-1 bg-[hsl(var(--border))]" />
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {/* Make — dropdown */}
        <div className="space-y-1">
          <label className="text-[10px] font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">
            Make
          </label>
          <div className="relative">
            <select
              value={value.vehicle_make}
              onChange={(e) => set("vehicle_make", e.target.value)}
              disabled={disabled}
              className={cn(
                "w-full appearance-none px-2.5 py-2 pr-7 text-xs rounded-md border border-[hsl(var(--border))] bg-white text-[hsl(var(--foreground))] focus:outline-none focus:ring-1 focus:ring-[hsl(var(--ring))] transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
                !value.vehicle_make && "text-[hsl(var(--muted-foreground))]"
              )}
            >
              <option value="" disabled>Select</option>
              {MAKES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-[hsl(var(--muted-foreground))] pointer-events-none" />
          </div>
        </div>

        {/* Model — text input */}
        <div className="space-y-1">
          <label className="text-[10px] font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">
            Model
          </label>
          <input
            type="text"
            value={value.vehicle_model}
            onChange={(e) => set("vehicle_model", e.target.value)}
            disabled={disabled}
            placeholder="e.g. Camry"
            className="w-full px-2.5 py-2 text-xs rounded-md border border-[hsl(var(--border))] bg-white text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:ring-1 focus:ring-[hsl(var(--ring))] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>

        {/* Year — dropdown */}
        <div className="space-y-1">
          <label className="text-[10px] font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">
            Year
          </label>
          <div className="relative">
            <select
              value={value.vehicle_year}
              onChange={(e) => set("vehicle_year", e.target.value)}
              disabled={disabled}
              className={cn(
                "w-full appearance-none px-2.5 py-2 pr-7 text-xs rounded-md border border-[hsl(var(--border))] bg-white text-[hsl(var(--foreground))] focus:outline-none focus:ring-1 focus:ring-[hsl(var(--ring))] transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
                !value.vehicle_year && "text-[hsl(var(--muted-foreground))]"
              )}
            >
              <option value="" disabled>Select</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-[hsl(var(--muted-foreground))] pointer-events-none" />
          </div>
        </div>
      </div>
    </div>
  );
}