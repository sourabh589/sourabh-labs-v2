import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Download,
  Github,
  Mail,
  Monitor,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { resolveAppIcon } from "@/lib/local-assets";
import { getAppStatusLabel, getPlatformLabel } from "@/lib/app-status";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

export const revalidate = 300;

interface FeaturedAppView {
  slug: string;
  name: string;
  shortDescription: string;
  platform: string;
  status: string;
  latestVersion: string | null;
  downloadCount: number;
  iconUrl: string | null;
}

const FALLBACK_APPS: FeaturedAppView[] = [
  {
    slug: "muse-music",
    name: "MUSE Music",
    shortDescription:
      "Offline-first Android music player with synced lyrics, live radio, and customizable themes.",
    platform: "ANDROID",
    status: "PUBLISHED",
    latestVersion: "1.3.2",
    downloadCount: 0,
    iconUrl: "/images/apps/muse-music/icon.jpg",
  },
  {
    slug: "sourabh-pc-remote",
    name: "Sourabh PC Remote",
    shortDescription:
      "Control your Windows PC over local Wi-Fi with screen mirroring, media controls, and file transfer.",
    platform: "ANDROID",
    status: "PUBLISHED",
    latestVersion: "3.0.1",
    downloadCount: 0,
    iconUrl: "/images/apps/sourabh-pc-remote/icon.jpg",
  },
  {
    slug: "pc-remote-windows-studio",
    name: "PC Remote Desktop Suite",
    shortDescription:
      "Upcoming native Windows 11 companion app with QR pairing and signed installer.",
    platform: "WINDOWS",
    status: "COMING_SOON",
    latestVersion: null,
    downloadCount: 0,
    iconUrl: "/images/apps/pc-remote-windows-studio/icon.jpg",
  },
];

export default async function HomePage() {
  let apps: FeaturedAppView[] = FALLBACK_APPS;
  let totalDownloads = 0;
  let releasedCount = 2;
  let upcomingCount = 1;

  try {
    const [dbApps, dlAgg, rel, up] = await Promise.all([
      prisma.app.findMany({
        where: { featured: true, status: { in: ["PUBLISHED", "COMING_SOON"] } },
        orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
        take: 6,
      }),
      prisma.app.aggregate({ _sum: { downloadCount: true } }),
      prisma.app.count({ where: { status: "PUBLISHED" } }),
      prisma.app.count({ where: { status: "COMING_SOON" } }),
    ]);

    if (dbApps.length > 0) {
      apps = dbApps.map((a) => ({
        slug: a.slug,
        name: a.name,
        shortDescription: a.shortDescription,
        platform: a.platform,
        status: a.status,
        latestVersion: a.latestVersion,
        downloadCount: a.downloadCount,
        iconUrl: resolveAppIcon(a.slug, a.iconUrl),
      }));
      totalDownloads = dlAgg._sum.downloadCount ?? 0;
      releasedCount = rel;
      upcomingCount = up;
    }
  } catch {
    // Graceful fallback when database is unavailable during static build
  }

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Hero Section */}
      <section className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-between gap-8 lg:col-span-7">
          <div className="space-y-5">
            <h1 className="font-display text-4xl font-bold leading-[1.04] tracking-[-0.04em] text-graphite sm:text-5xl lg:text-[3.5rem]">
              Focused software for Android and Windows.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-graphite-600 sm:text-lg">
              Independent apps built by Sourabh Samaddar — offline-first by default, verified with SHA-256 checksums, and free from unnecessary tracking.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <GlassButton href="/apps" size="lg">
                Explore Apps
                <ArrowRight className="h-4 w-4" />
              </GlassButton>
              <GlassButton href="/roadmap" variant="secondary" size="lg">
                View Roadmap
              </GlassButton>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-graphite/10 pt-5 text-xs font-medium text-graphite-500">
            <span className="inline-flex items-center gap-1.5">
              <Code2 className="h-4 w-4 text-teal" />
              Open Source
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-teal" />
              SHA-256 Verified
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-clay" />
              Zero Ad Tracking
            </span>
          </div>
        </div>

        <div className="flex lg:col-span-5">
          <GlassCard strength="strong" className="flex w-full flex-col justify-between p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-graphite/10 pb-4">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-graphite-400">
                Studio Overview
              </span>
              <span className="glass-badge-teal">Active</span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl border border-white/75 bg-white/55 p-3.5 shadow-sm">
                <div className="font-display text-2xl font-bold tracking-[-0.03em] text-graphite">
                  {releasedCount}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-graphite-500">
                  Released
                </div>
              </div>
              <div className="rounded-2xl border border-white/75 bg-white/55 p-3.5 shadow-sm">
                <div className="font-display text-2xl font-bold tracking-[-0.03em] text-graphite">
                  {upcomingCount}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-graphite-500">
                  Upcoming
                </div>
              </div>
              <div className="rounded-2xl border border-white/75 bg-white/55 p-3.5 shadow-sm">
                {totalDownloads > 0 ? (
                  <>
                    <div className="font-display text-2xl font-bold tracking-[-0.03em] text-teal">
                      {totalDownloads.toLocaleString()}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-graphite-500">
                      Downloads
                    </div>
                  </>
                ) : (
                  <>
                    <div className="font-display text-2xl font-bold tracking-[-0.03em] text-teal">
                      Free
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-graphite-500">
                      Direct Builds
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-teal/20 bg-teal/[0.08] p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
              <p className="text-xs leading-relaxed text-graphite-600">
                <strong className="text-graphite">No Login Required:</strong> Browse and download every release directly with checksum verification. Optional accounts are protected with Argon2id hashing and 2FA.
              </p>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* Featured Apps */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
              Releases
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.03em] text-graphite sm:text-3xl">
              Featured Applications
            </h2>
          </div>
          <Link
            href="/apps"
            className="inline-flex items-center gap-1 text-sm font-semibold leading-none text-teal transition hover:underline"
          >
            <span>All Apps</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {apps.map((app) => (
            <Link key={app.slug} href={`/apps/${app.slug}`} className="group block">
              <GlassCard hover className="flex h-full flex-col justify-between p-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[1.1rem] shadow-md ring-1 ring-graphite/10">
                      {app.iconUrl ? (
                        <img
                          src={app.iconUrl}
                          alt={app.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-teal/12 text-teal">
                          {app.platform === "WINDOWS" ? (
                            <Monitor className="h-7 w-7" />
                          ) : (
                            <Smartphone className="h-7 w-7" />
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
                    <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-graphite transition-colors group-hover:text-teal">
                      {app.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-graphite-500">
                      {app.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-graphite/10 pt-4 text-xs">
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
                    <span className="inline-flex items-center gap-1 font-semibold text-teal transition-transform duration-200 group-hover:translate-x-0.5">
                      Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>
      </section>

      {/* Single-purpose Open Source & Feedback Banner (no duplicate account buttons) */}
      <section>
        <GlassCard
          strength="tinted"
          className="flex flex-col gap-6 p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9"
        >
          <div className="max-w-xl space-y-2">
            <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-graphite">
              Built openly. Feedback welcome.
            </h2>
            <p className="text-sm leading-relaxed text-graphite-600">
              Explore the source code on GitHub, report bugs, or suggest features you&apos;d like to see in upcoming releases.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <GlassButton href="/contact" size="md">
              <Mail className="h-4 w-4" />
              Get in Touch
            </GlassButton>
            <GlassButton
              href="https://github.com/sourabh589"
              external
              variant="secondary"
              size="md"
            >
              <Github className="h-4 w-4" />
              View GitHub
            </GlassButton>
          </div>
        </GlassCard>
      </section>
    </div>
  );
}
