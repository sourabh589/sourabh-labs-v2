import { requireAdminOrRedirect } from "@/lib/auth";
import { getAllEditablePages } from "@/lib/page-content";
import { PagesEditor } from "@/components/admin/PagesEditor";

export const dynamic = "force-dynamic";

export default async function AdminPagesPage() {
  await requireAdminOrRedirect();
  const pages = await getAllEditablePages();

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
          Content
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite">
          Edit Pages
        </h1>
      </div>
      <PagesEditor initialPages={pages} />
    </div>
  );
}
