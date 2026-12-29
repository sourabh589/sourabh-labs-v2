import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check, Download, Github, Monitor, ShieldCheck, Smartphone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { resolveAppIcon, resolveLocalScreenshots } from "@/lib/local-assets";
import { formatFileSize, parseAppPermissions } from "@/lib/app-permissions";
import { getAppStatusLabel, getPlatformLabel } from "@/lib/app-status";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const app = await prisma.app.findUnique({ where: { slug } });
    if (!app) return { title: "App Not Found" };
    return { title: app.name, description: app.shortDescription };
  } catch {
    return { title: "App" };
  }
}

export default async function AppDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const app = await prisma.app.findUnique({
    where: { slug },
    include: {
      screenshots: { orderBy: { sortOrder: "asc" } },
      versions: {
        where: { isPublished: true },
        orderBy: { releasedAt: "desc" },
        include: { files: { where: { isPublic: true } } },
      },
    },
  });

  if (!app || app.status === "DRAFT") notFound();

  const latestVersion = app.versions[0];
  const latestFile = latestVersion?.files[0];
  const displayVersion = latestVersion?.versionName || app.latestVersion || null;
  const displaySize =
    (latestFile ? formatFileSize(latestFile.sizeBytes) : "") || app.fileSizeLabel || null;
  const permissions = parseAppPermissions(app.permissions);
  const iconUrl = resolveAppIcon(app.slug, app.iconUrl);
  const screenshots =
    app.screenshots.length > 0
      ? app.screenshots
      : resolveLocalScreenshots(app.slug, app.name);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.name,
    operatingSystem:
      app.minOsVersion || (app.platform === "ANDROID" ? "Android" : "Windows"),
    applicationCategory: "UtilitiesApplication",
    softwareVersion: displayVersion ?? "Upcoming",
    author: { "@type": "Person", name: "Sourabh Samaddar" },
  };
  // Escape '<' so user-edited strings can never break out of the <script> tag.
  const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  return (
    <article className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd }}
      />

      <GlassCard strength="strong" className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-5">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-graphite/10 bg-white shadow-sm">
              {iconUrl ? (
                <img src={iconUrl} alt={app.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-teal/10 text-teal">
                  {app.platform === "WINDOWS" ? (
                    <Monitor className="h-8 w-8" />
                  ) : (
                    <Smartphone className="h-8 w-8" />
                  )}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="glass-badge">{getPlatformLabel(app.platform)}</span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    app.status === "PUBLISHED" ? "status-published" : "status-coming"
                  }`}
                >
                  {getAppStatusLabel(app.status)}
                </span>
                {displayVersion && (
                  <span className="glass-badge font-mono">v{displayVersion}</span>
                )}
                {displaySize && <span className="glass-badge">{displaySize}</span>}
              </div>
              <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-graphite sm:text-4xl">
                {app.name}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-graphite-500">
                {app.shortDescription}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            {latestFile && (
              <GlassButton href={`/api/download/${latestFile.id}`} size="lg">
                <Download className="h-4 w-4" />
                Download {latestFile.fileType}
              </GlassButton>
            )}
            {app.githubRepoUrl && (
              <GlassButton href={app.githubRepoUrl} external variant="secondary" size="lg">
                <Github className="h-4 w-4" />
                Source
              </GlassButton>
            )}
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="p-6 lg:col-span-2 space-y-4">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-graphite">
            Overview
          </h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-graphite-600 sm:text-base">
            {app.fullDescription}
          </p>

          {app.features.length > 0 && (
            <div className="pt-3">
              <h3 className="mb-3 font-display text-base font-bold text-graphite">
                Key Features
              </h3>
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {app.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 rounded-xl border border-graphite/8 bg-white/55 px-3.5 py-2.5 text-sm text-graphite-600"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </GlassCard>

        <GlassCard className="p-6 space-y-4">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-graphite">
            Release Info
          </h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-graphite/8 pb-2">
              <dt className="text-graphite-400">Downloads</dt>
              <dd className="font-mono font-semibold text-graphite">
                {app.downloadCount.toLocaleString()}
              </dd>
            </div>
            {app.minOsVersion && (
              <div className="flex justify-between border-b border-graphite/8 pb-2">
                <dt className="text-graphite-400">Minimum OS</dt>
                <dd className="font-medium text-graphite">{app.minOsVersion}</dd>
              </div>
            )}
            {latestFile && (
              <div className="space-y-1">
                <dt className="text-graphite-400">SHA-256 Checksum</dt>
                <dd className="break-all rounded-xl bg-canvas p-2 font-mono text-[11px] text-graphite-600">
                  {latestFile.sha256}
                </dd>
              </div>
            )}
          </dl>

          {permissions.length > 0 && (
            <div className="border-t border-graphite/10 pt-4 space-y-2.5">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-graphite-500">
                <ShieldCheck className="h-4 w-4 text-teal" /> Permissions
              </h3>
              {permissions.map((perm) => (
                <div
                  key={perm.name}
                  className="rounded-xl bg-white/60 p-3 text-xs border border-graphite/8"
                >
                  <div className="font-semibold text-graphite">{perm.name}</div>
                  <div className="mt-0.5 text-graphite-500">{perm.reason}</div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {screenshots.length > 0 && (
        <GlassCard className="p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-graphite">Screenshots</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {screenshots.map((s) => (
              <figure
                key={s.id}
                className="overflow-hidden rounded-2xl border border-graphite/10 bg-white"
              >
                <img
                  src={s.url}
                  alt={s.altText}
                  className="aspect-video w-full object-cover"
                />
                {s.caption && (
                  <figcaption className="px-3 py-2 text-xs text-graphite-500">
                    {s.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </GlassCard>
      )}
    </article>
  );
}
