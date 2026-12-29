import { requireAdminOrRedirect } from "@/lib/auth";
import { AmbientBackdrop } from "@/components/glass/AmbientBackdrop";
import { AdminNav } from "@/components/admin/AdminNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdminOrRedirect();

  return (
    <div className="relative flex min-h-screen flex-col lg:flex-row">
      <AmbientBackdrop />
      <AdminNav />
      <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
