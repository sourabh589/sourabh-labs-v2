import { prisma } from "@/lib/prisma";
import { resolveAppIcon } from "@/lib/local-assets";
import { AppsCatalog, type CatalogApp } from "@/components/public/AppsCatalog";

export const revalidate = 300;
export const metadata = {
  title: "Apps",
  description: "Browse Android and Windows applications built by Sourabh Labs.",
};

export default async function AppsPage() {
  let apps: CatalogApp[] = [];
  try {
    const rows = await prisma.app.findMany({
      where: { status: { in: ["PUBLISHED", "COMING_SOON"] } },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { updatedAt: "desc" }],
    });
    apps = rows.map((a) => ({
      slug: a.slug,
      name: a.name,
      shortDescription: a.shortDescription,
      platform: a.platform,
      status: a.status,
      tags: a.tags,
      latestVersion: a.latestVersion,
      downloadCount: a.downloadCount,
      iconUrl: resolveAppIcon(a.slug, a.iconUrl),
    }));
  } catch {
    apps = [];
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
          Catalog
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite sm:text-4xl">
          All Applications
        </h1>
        <p className="mt-2 text-sm text-graphite-500">
          Verified builds for Android and Windows with transparent changelogs.
        </p>
      </div>
      <AppsCatalog apps={apps} />
    </div>
  );
}
