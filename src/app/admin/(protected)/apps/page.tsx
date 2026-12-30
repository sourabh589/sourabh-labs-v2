import Link from "next/link";
import { ExternalLink, Monitor, Pencil, Plus, Smartphone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { resolveAppIcon } from "@/lib/local-assets";
import { getAppStatusLabel, getPlatformLabel } from "@/lib/app-status";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

export const dynamic = "force-dynamic";

export default async function AdminAppsPage() {
  await requireAdminOrRedirect();

  const apps = await prisma.app.findMany({
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { updatedAt: "desc" }],
    include: { _count: { select: { versions: true, screenshots: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
            Catalog
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite">
            Apps & Releases
          </h1>
          <p className="mt-1 text-sm text-graphite-500">
            Create, edit, upload screenshots, and publish verified APK/EXE/MSI builds.
          </p>
        </div>
        <GlassButton href="/admin/apps/new">
          <Plus className="h-4 w-4" />
          New App
        </GlassButton>
      </div>

      {apps.length === 0 ? (
        <GlassCard className="p-10 text-center space-y-4">
          <p className="text-sm text-graphite-500">No apps created yet.</p>
          <GlassButton href="/admin/apps/new">
            <Plus className="h-4 w-4" />
            Create Your First App
          </GlassButton>
        </GlassCard>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {apps.map((app) => {
            const icon = resolveAppIcon(app.slug, app.iconUrl);
            const statusCls =
              app.status === "PUBLISHED"
                ? "status-published"
                : app.status === "COMING_SOON"
                ? "status-coming"
                : "status-draft";

            return (
              <GlassCard key={app.id} className="flex flex-col justify-between gap-4 p-5">
                <div className="flex items-start gap-4">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-graphite/10 bg-white shadow-sm">
                    {icon ? (
                      <img src={icon} alt={app.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-teal/10 text-teal">
                        {app.platform === "WINDOWS" ? (
                          <Monitor className="h-6 w-6" />
                        ) : (
                          <Smartphone className="h-6 w-6" />
                        )}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="truncate font-display text-lg font-bold text-graphite">
                        {app.name}
                      </h2>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusCls}`}>
                        {getAppStatusLabel(app.status)}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-sm text-graphite-500">
                      {app.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-graphite/10 pt-3 text-xs text-graphite-400">
                  <span>
                    {getPlatformLabel(app.platform)} · {app._count.versions} ver ·{" "}
                    {app._count.screenshots} shot · {app.downloadCount} dl
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/apps/${app.slug}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-graphite/12 bg-white/70 px-3 py-1.5 font-semibold text-graphite-600 hover:bg-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      View
                    </Link>
                    <GlassButton href={`/admin/apps/${app.id}`} size="sm">
                      <Pencil className="h-3.5 w-3.5" />
                      Manage
                    </GlassButton>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
