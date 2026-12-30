import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdminOrRedirect();

  const [totalApps, downloadAgg, unreadMessages, userCount, recentMessages] =
    await Promise.all([
      prisma.app.count(),
      prisma.app.aggregate({ _sum: { downloadCount: true } }),
      prisma.message.count({ where: { isRead: false } }),
      prisma.user.count({ where: { role: "USER" } }),
      prisma.message.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    ]);

  const stats = [
    { label: "Total Apps", value: totalApps },
    { label: "Total Downloads", value: downloadAgg._sum.downloadCount ?? 0 },
    { label: "Registered Users", value: userCount },
    { label: "Unread Messages", value: unreadMessages },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
            Console
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite">
            Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <GlassButton href="/admin/apps/new" size="sm">
            + New App
          </GlassButton>
          <GlassButton href="/admin/updates" variant="secondary" size="sm">
            Push App Update
          </GlassButton>
          <GlassButton href="/admin/settings" variant="secondary" size="sm">
            Security & 2FA
          </GlassButton>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <GlassCard key={s.label} className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-graphite-400">
              {s.label}
            </p>
            <p className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-teal">
              {s.value.toLocaleString()}
            </p>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-graphite">
            Recent Messages
          </h2>
          <Link
            href="/admin/messages"
            className="text-xs font-semibold text-teal hover:underline"
          >
            Open Inbox →
          </Link>
        </div>
        <div className="divide-y divide-graphite/10">
          {recentMessages.length === 0 ? (
            <p className="py-4 text-sm text-graphite-500">No messages yet.</p>
          ) : (
            recentMessages.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-graphite">
                    {m.subject}
                  </p>
                  <p className="truncate text-xs text-graphite-400">
                    {m.name} ({m.email})
                  </p>
                </div>
                {!m.isRead && <span className="glass-badge-clay">New</span>}
              </div>
            ))
          )}
        </div>
      </GlassCard>
    </div>
  );
}
