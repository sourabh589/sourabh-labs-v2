import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { RoadmapManager } from "@/components/admin/RoadmapManager";

export const dynamic = "force-dynamic";

export default async function AdminRoadmapPage() {
  await requireAdminOrRedirect();

  const [items, apps] = await Promise.all([
    prisma.roadmapItem.findMany({
      include: { app: { select: { name: true } } },
      orderBy: [{ sortOrder: "asc" }, { upvoteCount: "desc" }],
    }),
    prisma.app.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
          Planning
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite">
          Roadmap Manager
        </h1>
        <p className="mt-1 text-sm text-graphite-500">
          Add, edit, prioritize, and remove public roadmap items and track user votes.
        </p>
      </div>

      <RoadmapManager
        apps={apps}
        initialItems={items.map((item) => ({
          id: item.id,
          appId: item.appId,
          appName: item.app?.name ?? null,
          title: item.title,
          description: item.description,
          platform: item.platform,
          status: item.status,
          targetQuarter: item.targetQuarter ?? "",
          sortOrder: item.sortOrder,
          upvoteCount: item.upvoteCount,
        }))}
      />
    </div>
  );
}
