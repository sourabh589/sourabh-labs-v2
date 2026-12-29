import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { getAppStatusLabel, getPlatformLabel } from "@/lib/app-status";
import { GlassCard } from "@/components/glass/GlassCard";

export const dynamic = "force-dynamic";

export default async function AdminAppsPage() {
  await requireAdminOrRedirect();

  const apps = await prisma.app.findMany({
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { updatedAt: "desc" }],
    include: { _count: { select: { versions: true, screenshots: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
          Catalog
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite">
          Apps & Releases
        </h1>
        <p className="mt-1 text-sm text-graphite-500">
          Manage published apps, versions, and verified downloads.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {apps.map((app) => (
          <GlassCard key={app.id} className="flex flex-col justify-between gap-4 p-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-graphite">
                  {app.name}
                </h2>
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    app.status === "PUBLISHED" ? "status-published" : "status-coming"
                  }`}
                >
                  {getAppStatusLabel(app.status)}
                </span>
              </div>
              <p className="text-sm text-graphite-500">{app.shortDescription}</p>
            </div>
            <div className="flex items-center justify-between border-t border-graphite/10 pt-3 text-xs text-graphite-400">
              <span>
                {getPlatformLabel(app.platform)} · {app._count.versions} version(s) ·{" "}
                {app.downloadCount} downloads
              </span>
              <Link
                href={`/apps/${app.slug}`}
                className="font-semibold text-teal hover:underline"
              >
                View page →
              </Link>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
