import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { parseAppPermissions } from "@/lib/app-permissions";
import { AppForm } from "@/components/admin/AppForm";
import { ScreenshotManager } from "@/components/admin/ScreenshotManager";
import { ReleaseUploader } from "@/components/admin/ReleaseUploader";

export const dynamic = "force-dynamic";

export default async function AdminEditAppPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminOrRedirect();
  const { id } = await params;

  const app = await prisma.app.findUnique({
    where: { id },
    include: {
      screenshots: { orderBy: { sortOrder: "asc" } },
      versions: {
        orderBy: { releasedAt: "desc" },
        include: { files: true },
      },
    },
  });

  if (!app) notFound();

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
          Manage App
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite">
          {app.name}
        </h1>
        <p className="mt-1 text-sm text-graphite-500">
          Edit details, manage screenshots, and publish verified APK/EXE/MSI releases.
        </p>
      </div>

      <AppForm
        initial={{
          id: app.id,
          name: app.name,
          slug: app.slug,
          shortDescription: app.shortDescription,
          fullDescription: app.fullDescription,
          features: app.features,
          platform: app.platform,
          status: app.status,
          tags: app.tags,
          iconUrl: app.iconUrl ?? "",
          latestVersion: app.latestVersion ?? "",
          latestChangelog: app.latestChangelog ?? "",
          minOsVersion: app.minOsVersion ?? "",
          fileSizeLabel: app.fileSizeLabel ?? "",
          permissions: parseAppPermissions(app.permissions),
          githubRepoUrl: app.githubRepoUrl ?? "",
          playStoreUrl: app.playStoreUrl ?? "",
          privacyPolicyUrl: app.privacyPolicyUrl ?? "",
          featured: app.featured,
        }}
      />

      <ScreenshotManager
        appId={app.id}
        initialScreenshots={app.screenshots.map((s) => ({
          id: s.id,
          url: s.url,
          altText: s.altText,
          caption: s.caption,
          sortOrder: s.sortOrder,
        }))}
      />

      <ReleaseUploader
        appId={app.id}
        appSlug={app.slug}
        versions={app.versions.map((v) => ({
          id: v.id,
          versionName: v.versionName,
          isLatest: v.isLatest,
          isPublished: v.isPublished,
          githubReleaseUrl: v.githubReleaseUrl,
          releasedAt: v.releasedAt.toISOString(),
          files: v.files.map((f) => ({
            id: f.id,
            fileName: f.fileName,
            fileType: f.fileType,
            sizeBytes: f.sizeBytes.toString(),
            sha256: f.sha256,
            downloadCount: f.downloadCount,
          })),
        }))}
      />
    </div>
  );
}
