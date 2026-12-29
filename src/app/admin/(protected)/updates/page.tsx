import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { UpdatesManager } from "@/components/admin/UpdatesManager";

export const dynamic = "force-dynamic";

export default async function AdminUpdatesPage() {
  await requireAdminOrRedirect();

  const [releases, usersCount] = await Promise.all([
    prisma.appRelease.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
    prisma.user.count({ where: { role: "USER" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
          Muse Connect
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite">
          Push App Updates
        </h1>
        <p className="mt-1 text-sm text-graphite-500">
          Publish Windows (.exe) or Android (.apk) releases ({usersCount} registered users).
        </p>
      </div>
      <UpdatesManager
        initialReleases={releases.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
