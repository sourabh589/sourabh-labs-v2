"use client";

import { useState } from "react";
import { ArrowBigUp, Check } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { getPlatformLabel } from "@/lib/app-status";

export interface RoadmapViewItem {
  id: string;
  title: string;
  description: string;
  platform: string;
  status: string;
  targetQuarter: string | null;
  upvoteCount: number;
  appName?: string | null;
}

const GROUPS = [
  { key: "IN_PROGRESS", label: "In Progress", badge: "glass-badge-teal" },
  { key: "PLANNED", label: "Planned", badge: "glass-badge-clay" },
  { key: "RELEASED", label: "Released", badge: "glass-badge" },
];

export function RoadmapTimeline({
  initialItems,
}: {
  initialItems: RoadmapViewItem[];
}) {
  const [items, setItems] = useState(initialItems);
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleVote(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/roadmap/${id}/vote`, { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        if (typeof data.upvoteCount === "number") {
          setItems((prev) =>
            prev.map((item) =>
              item.id === id ? { ...item, upvoteCount: data.upvoteCount } : item
            )
          );
        }
        setVotedIds((prev) => new Set(prev).add(id));
      }
    } finally {
      setBusyId(null);
    }
  }

  if (items.length === 0) {
    return (
      <GlassCard className="p-10 text-center text-sm text-graphite-500">
        Roadmap items will appear here once published.
      </GlassCard>
    );
  }

  return (
    <div className="space-y-8">
      {GROUPS.map((group) => {
        const rows = items.filter((i) => i.status === group.key);
        if (rows.length === 0) return null;

        return (
          <section key={group.key} className="space-y-4">
            <div className="flex items-center gap-3">
              <span className={group.badge}>{group.label}</span>
              <span className="text-xs text-graphite-400">
                {rows.length} item{rows.length === 1 ? "" : "s"}
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {rows.map((item) => {
                const voted = votedIds.has(item.id);
                return (
                  <GlassCard
                    key={item.id}
                    className="flex items-start justify-between gap-4 p-5"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-graphite-400">
                        <span className="font-semibold text-graphite-600">
                          {getPlatformLabel(item.platform)}
                        </span>
                        {item.targetQuarter && <span>· {item.targetQuarter}</span>}
                        {item.appName && <span>· {item.appName}</span>}
                      </div>
                      <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-graphite">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-graphite-500">
                        {item.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === item.id || voted}
                      onClick={() => handleVote(item.id)}
                      className={`flex shrink-0 flex-col items-center rounded-2xl border px-3 py-2 text-xs font-semibold transition ${
                        voted
                          ? "border-teal/25 bg-teal/10 text-teal-800"
                          : "border-graphite/12 bg-white/70 text-graphite-600 hover:border-teal/30 hover:text-teal"
                      }`}
                    >
                      {voted ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <ArrowBigUp className="h-4 w-4" />
                      )}
                      <span className="font-mono">{item.upvoteCount}</span>
                    </button>
                  </GlassCard>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
