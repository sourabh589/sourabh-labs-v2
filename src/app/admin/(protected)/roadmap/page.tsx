import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { GlassCard } from "@/components/glass/GlassCard";
import { getPlatformLabel } from "@/lib/app-status";

export const dynamic = "force-dynamic";

export default async function AdminRoadmapPage() {
  await requireAdminOrRedirect();

  const items = await prisma.roadmapItem.findMany({
    include: { app: { select: { name: true } } },
    orderBy: [{ sortOrder: "asc" }, { upvoteCount: "desc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
          Planning
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite">
          Roadmap Items
        </h1>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <GlassCard className="p-8 text-center text-sm text-graphite-500">
            No roadmap items yet.
          </GlassCard>
        ) : (
          items.map((item) => (
            <GlassCard key={item.id} className="flex items-center justify-between gap-4 p-5">
              <div>
                <div className="flex items-center gap-2 text-xs text-graphite-400">
                  <span className="glass-badge">{item.status}</span>
                  <span>{getPlatformLabel(item.platform)}</span>
                  {item.targetQuarter && <span>· {item.targetQuarter}</span>}
                </div>
                <h2 className="mt-1.5 font-display text-base font-bold text-graphite">
                  {item.title}
                </h2>
                <p className="text-sm text-graphite-500">{item.description}</p>
              </div>
              <div className="shrink-0 rounded-xl bg-teal/10 px-3 py-1.5 font-mono text-xs font-bold text-teal-800">
                {item.upvoteCount} votes
              </div>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
}
