import { requireAdminOrRedirect } from "@/lib/auth";
import { AppForm } from "@/components/admin/AppForm";

export const dynamic = "force-dynamic";

export default async function AdminNewAppPage() {
  await requireAdminOrRedirect();

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
          Catalog
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite">
          Add New App
        </h1>
        <p className="mt-1 text-sm text-graphite-500">
          Create your app listing first, then upload screenshots and release binaries on the next screen.
        </p>
      </div>
      <AppForm />
    </div>
  );
}
