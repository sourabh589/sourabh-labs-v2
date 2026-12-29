import { prisma } from "@/lib/prisma";
import {
  RoadmapTimeline,
  type RoadmapViewItem,
} from "@/components/public/RoadmapTimeline";

export const revalidate = 120;
export const metadata = {
  title: "Roadmap",
  description: "Track and upvote upcoming features across Sourabh Labs apps.",
};

export default async function RoadmapPage() {
  let items: RoadmapViewItem[] = [];
  try {
    const rows = await prisma.roadmapItem.findMany({
      include: { app: { select: { name: true } } },
      orderBy: [{ sortOrder: "asc" }, { upvoteCount: "desc" }],
    });
    items = rows.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      platform: r.platform,
      status: r.status,
      targetQuarter: r.targetQuarter,
      upvoteCount: r.upvoteCount,
      appName: r.app?.name ?? null,
    }));
  } catch {
    items = [];
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
          Public Plan
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite sm:text-4xl">
          Product Roadmap
        </h1>
        <p className="mt-2 text-sm text-graphite-500">
          See what is shipping next and upvote the features you care about most.
        </p>
      </div>
      <RoadmapTimeline initialItems={items} />
    </div>
  );
}
