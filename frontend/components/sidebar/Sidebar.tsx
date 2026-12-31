"use client";

import { useState } from "react";
import {
  FileText,
  Stethoscope,
  Clock,
  Settings,
  Zap,
  ChevronRight,
  User,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  icon: React.ElementType;
  badge?: number;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Documents", icon: FileText },
  { label: "Diagnose", icon: Stethoscope },
  { label: "History", icon: Clock, badge: 3 },
  { label: "Settings", icon: Settings },
];

export function Sidebar() {
  const [active, setActive] = useState("Documents");

  return (
    <aside className="flex flex-col w-56 shrink-0 h-full bg-[hsl(var(--sidebar-bg))] border-r border-[hsl(var(--sidebar-border))]">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-5 border-b border-[hsl(var(--sidebar-border))]">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 shadow-sm shadow-blue-950/40">
          <Zap className="w-4 h-4 text-white" strokeWidth={2.5} />
        </div>
        <span className="text-[15px] font-semibold text-[hsl(var(--sidebar-text-active))] tracking-tight">
          VehicleAI
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2.5 py-4 space-y-0.5 overflow-y-auto">
        <p className="px-2.5 pb-2.5 text-[10px] font-semibold uppercase tracking-widest text-[hsl(var(--sidebar-text))] opacity-40">
          Workspace
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.label;

          return (
            <button
              key={item.label}
              onClick={() => setActive(item.label)}
              className={cn(
                "relative w-full flex items-center justify-between px-2.5 py-[7px] rounded-lg text-[13px] transition-all duration-150 group",
                isActive
                  ? "bg-[hsl(var(--sidebar-hover))] text-[hsl(var(--sidebar-text-active))]"
                  : "text-[hsl(var(--sidebar-text))] hover:bg-[hsl(var(--sidebar-hover))]/60 hover:text-[hsl(var(--sidebar-text-active))]"
              )}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-full bg-blue-500" />
              )}
              <div className="flex items-center gap-2.5">
                <Icon
                  className={cn(
                    "w-[15px] h-[15px] shrink-0 transition-colors",
                    isActive
                      ? "text-blue-400"
                      : "text-[hsl(var(--sidebar-text))] opacity-70 group-hover:opacity-100 group-hover:text-[hsl(var(--sidebar-text-active))]"
                  )}
                />
                <span className="font-medium">{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-blue-500/15 text-blue-400 tabular-nums">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="px-2.5 py-3 border-t border-[hsl(var(--sidebar-border))] space-y-0.5">
        <button className="w-full flex items-center gap-2.5 px-2.5 py-[7px] rounded-lg text-[hsl(var(--sidebar-text))] hover:bg-[hsl(var(--sidebar-hover))]/60 hover:text-[hsl(var(--sidebar-text-active))] transition-all duration-150 text-[13px]">
          <Bell className="w-[15px] h-[15px] opacity-70" />
          <span className="font-medium">Notifications</span>
        </button>

        <div className="flex items-center gap-2.5 px-2.5 py-2 mt-1 rounded-lg hover:bg-[hsl(var(--sidebar-hover))]/60 transition-all duration-150 cursor-pointer group">
          <div className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-[hsl(var(--sidebar-border))] to-[hsl(240_6%_16%)] shrink-0 ring-1 ring-[hsl(var(--sidebar-border))]">
            <User className="w-3.5 h-3.5 text-[hsl(var(--sidebar-text))]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[12.5px] font-medium text-[hsl(var(--sidebar-text-active))] truncate">
              Admin
            </p>
            <p className="text-[10.5px] text-[hsl(var(--sidebar-text))] truncate opacity-70">
              Free plan
            </p>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-[hsl(var(--sidebar-text))] opacity-0 group-hover:opacity-60 transition-opacity shrink-0" />
        </div>
      </div>
    </aside>
  );
}