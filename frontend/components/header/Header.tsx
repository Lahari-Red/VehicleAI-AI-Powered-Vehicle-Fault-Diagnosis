"use client";

import { Search } from "lucide-react";

export function Header() {
  return (
    <header className="flex items-center justify-between px-6 py-3 border-b border-[hsl(var(--border))] bg-[hsl(var(--surface-0,_#fff))] shrink-0">
      <div>
        <h1 className="text-sm font-semibold text-[hsl(var(--foreground))] tracking-tight">
          Vehicle Manual Intelligence
        </h1>
        <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
          Upload service manuals and diagnose faults with AI
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden sm:block">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[hsl(var(--muted-foreground))]" />
          <input
            type="text"
            placeholder="Search manuals..."
            readOnly
            className="pl-8 pr-3 py-1.5 text-xs rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:ring-1 focus:ring-[hsl(var(--ring))] w-48"
          />
        </div>

        {/* Backend status indicator */}
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--muted))]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-medium text-[hsl(var(--muted-foreground))]">
            Backend online
          </span>
        </div>
      </div>
    </header>
  );
}