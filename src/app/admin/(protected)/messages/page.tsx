import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { MessagesInbox } from "@/components/admin/MessagesInbox";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  await requireAdminOrRedirect();

  const rows = await prisma.message.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
          Inbox
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite">
          Contact Messages
        </h1>
      </div>
      <MessagesInbox
        initialMessages={rows.map((m) => ({
          id: m.id,
          name: m.name,
          email: m.email,
          subject: m.subject,
          body: m.body,
          isRead: m.isRead,
          createdAt: m.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
