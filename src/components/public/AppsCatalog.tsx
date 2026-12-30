"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Download, Monitor, Search, Smartphone } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { getAppStatusLabel, getPlatformLabel } from "@/lib/app-status";

export interface CatalogApp {
  slug: string;
  name: string;
  shortDescription: string;
  platform: string;
  status: string;
  tags: string[];
  latestVersion: string | null;
  downloadCount: number;
  iconUrl: string | null;
}

const FILTERS = [
  { key: "ALL", label: "All" },
  { key: "ANDROID", label: "Android" },
  { key: "WINDOWS", label: "Windows" },
  { key: "CROSS_PLATFORM", label: "Cross-Platform" },
];

export function AppsCatalog({ apps }: { apps: CatalogApp[] }) {
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter((app) => {
      if (platform !== "ALL" && app.platform !== platform) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.shortDescription.toLowerCase().includes(q) ||
        app.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [apps, platform, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setPlatform(f.key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                platform === f.key
                  ? "bg-teal text-white shadow-sm"
                  : "border border-graphite/10 bg-white/65 text-graphite-600 hover:bg-white/90"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps or tags..."
            className="glass-input pl-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <GlassCard className="p-10 text-center text-sm text-graphite-500">
          No apps match your current filter.
        </GlassCard>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((app) => (
            <Link key={app.slug} href={`/apps/${app.slug}`} className="group block">
              <GlassCard hover className="flex h-full flex-col justify-between p-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl shadow-md ring-1 ring-graphite/10">
                      {app.iconUrl ? (
                        <img
                          src={app.iconUrl}
                          alt={app.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-teal/12 text-teal">
                          {app.platform === "WINDOWS" ? (
                            <Monitor className="h-6 w-6" />
                          ) : (
                            <Smartphone className="h-6 w-6" />
                          )}
                        </div>
                      )}
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                        app.status === "PUBLISHED" ? "status-published" : "status-coming"
                      }`}
                    >
                      {getAppStatusLabel(app.status)}
                    </span>
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-graphite transition-colors group-hover:text-teal">
                      {app.name}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-graphite-500">
                      {app.shortDescription}
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-graphite/10 pt-3.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-graphite-600">
                    {app.platform === "WINDOWS" ? (
                      <Monitor className="h-3.5 w-3.5 text-graphite-400" />
                    ) : (
                      <Smartphone className="h-3.5 w-3.5 text-graphite-400" />
                    )}
                    {getPlatformLabel(app.platform)}
                    {app.latestVersion ? ` · v${app.latestVersion}` : ""}
                  </span>
                  {app.downloadCount > 0 ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-teal">
                      <Download className="h-3.5 w-3.5" />
                      {app.downloadCount.toLocaleString()}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-teal">
                      Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
