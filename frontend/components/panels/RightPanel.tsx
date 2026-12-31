"use client";

import {
  Database,
  Activity,
  Upload,
  Stethoscope,
  Search,
  Trash2,
  Circle,
} from "lucide-react";
import { ActivityItem, SystemStat } from "@/types";
import { cn } from "@/lib/utils";

type Props = {
  stats: SystemStat[];
  activity: ActivityItem[];
};

const ACTIVITY_ICONS = {
  upload: Upload,
  diagnosis: Stethoscope,
  search: Search,
  delete: Trash2,
};

const ACTIVITY_COLORS = {
  upload: "text-blue-500 bg-blue-50",
  diagnosis: "text-emerald-500 bg-emerald-50",
  search: "text-violet-500 bg-violet-50",
  delete: "text-red-500 bg-red-50",
};

const STATUS_DOT = {
  ok: "bg-emerald-500",
  warn: "bg-amber-500",
  error: "bg-red-500",
};

export function RightPanel({ stats, activity }: Props) {
  return (
    <aside className="w-64 shrink-0 flex flex-col gap-4 overflow-y-auto">
      {/* System stats */}
      <div className="rounded-xl border border-[hsl(var(--border))] bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
          <div className="flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-[hsl(var(--muted-foreground))]" />
            <h3 className="text-xs font-semibold text-[hsl(var(--foreground))]">System</h3>
          </div>
        </div>
        <div className="divide-y divide-[hsl(var(--border))]">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-center justify-between px-4 py-2.5">
              <div>
                <p className="text-[10px] text-[hsl(var(--muted-foreground))] font-medium uppercase tracking-wide">
                  {stat.label}
                </p>
                {stat.sub && (
                  <p className="text-[10px] text-[hsl(var(--muted-foreground))] mt-0.5">
                    {stat.sub}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold text-[hsl(var(--foreground))] font-mono">
                  {stat.value}
                </span>
                {stat.status && (
                  <span className={cn("w-1.5 h-1.5 rounded-full", STATUS_DOT[stat.status])} />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent activity */}
      <div className="rounded-xl border border-[hsl(var(--border))] bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-[hsl(var(--muted-foreground))]" />
            <h3 className="text-xs font-semibold text-[hsl(var(--foreground))]">Recent Activity</h3>
          </div>
        </div>
        <div className="divide-y divide-[hsl(var(--border))]">
          {activity.map((item) => {
            const Icon = ACTIVITY_ICONS[item.type];
            const colorClass = ACTIVITY_COLORS[item.type];

            return (
              <div key={item.id} className="flex items-start gap-3 px-4 py-3">
                <div className={cn(
                  "flex items-center justify-center w-6 h-6 rounded-md shrink-0 mt-0.5",
                  colorClass
                )}>
                  <Icon className="w-3 h-3" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[hsl(var(--foreground))] leading-snug">
                    {item.label}
                  </p>
                  <p className="text-[10px] text-[hsl(var(--muted-foreground))] mt-0.5">
                    {item.meta}
                  </p>
                  <p className="text-[10px] text-[hsl(var(--muted-foreground))] mt-1 font-mono">
                    {item.timestamp}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}