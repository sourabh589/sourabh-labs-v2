import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download, ShieldCheck, Smartphone, Monitor } from "lucide-react";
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
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-graphite sm:text-5xl lg:text-6xl">
            Focused software for Android and Windows.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-graphite-500 sm:text-lg">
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

        <div className="lg:col-span-5">
          <GlassCard strength="strong" className="p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-graphite/10 pb-4">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-graphite-400">
                Studio Overview
              </span>
              <span className="glass-badge-teal">Active</span>
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="rounded-2xl bg-white/55 p-3.5 border border-graphite/8">
                <div className="font-display text-2xl font-bold tracking-[-0.03em] text-graphite">
                  {releasedCount}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-graphite-400">
                  Released
                </div>
              </div>
              <div className="rounded-2xl bg-white/55 p-3.5 border border-graphite/8">
                <div className="font-display text-2xl font-bold tracking-[-0.03em] text-graphite">
                  {upcomingCount}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-graphite-400">
                  Upcoming
                </div>
              </div>
              <div className="rounded-2xl bg-white/55 p-3.5 border border-graphite/8">
                <div className="font-display text-2xl font-bold tracking-[-0.03em] text-teal">
                  {totalDownloads.toLocaleString()}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-graphite-400">
                  Downloads
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-teal/15 bg-teal/[0.06] p-4 flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
              <div className="text-xs leading-relaxed text-graphite-600">
                <strong className="text-graphite">Security First:</strong> User and admin credentials are stored strictly as Argon2id hashes, with optional TOTP 2FA and single-use password reset links.
              </div>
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
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal hover:underline"
          >
            All apps <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {apps.map((app) => (
            <Link key={app.slug} href={`/apps/${app.slug}`} className="group block">
              <GlassCard hover className="flex h-full flex-col justify-between p-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-graphite/10 bg-white shadow-sm">
                      {app.iconUrl ? (
                        <img
                          src={app.iconUrl}
                          alt={app.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-teal/10 text-teal">
                          {app.platform === "WINDOWS" ? (
                            <Monitor className="h-7 w-7" />
                          ) : (
                            <Smartphone className="h-7 w-7" />
                          )}
                        </div>
                      )}
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        app.status === "PUBLISHED" ? "status-published" : "status-coming"
                      }`}
                    >
                      {getAppStatusLabel(app.status)}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-graphite group-hover:text-teal transition-colors">
                      {app.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-graphite-500">
                      {app.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-graphite/8 pt-4 text-xs text-graphite-400">
                  <span className="font-medium text-graphite-600">
                    {getPlatformLabel(app.platform)}
                    {app.latestVersion ? ` · v${app.latestVersion}` : ""}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-teal">
                    <Download className="h-3.5 w-3.5" />
                    {app.downloadCount.toLocaleString()}
                  </span>
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>
      </section>

      {/* Account CTA Banner */}
      <section>
        <GlassCard strength="tinted" className="flex flex-col gap-6 p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
          <div className="max-w-xl space-y-2">
            <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-graphite">
              Create a free Sourabh Labs account
            </h2>
            <p className="text-sm leading-relaxed text-graphite-600">
              Vote on upcoming features, manage your profile and optional 2FA, reset your password anytime, or permanently delete your account whenever you choose.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <GlassButton href="/signup" size="md">
              Create Account
            </GlassButton>
            <GlassButton href="/login" variant="secondary" size="md">
              Sign In
            </GlassButton>
          </div>
        </GlassCard>
      </section>
    </div>
  );
}
