import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { completeUploadSchema } from "@/lib/validations/schemas";
import { getObjectBuffer, validateReleaseUpload } from "@/lib/storage";
import { publishAssetToGitHubRelease } from "@/lib/github";
import { handlePrismaError, safeParseJson } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = completeUploadSchema.safeParse(await safeParseJson(req));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const releaseCheck = validateReleaseUpload({
    fileName: data.fileName,
    mimeType: data.mimeType,
    sizeBytes: data.sizeBytes,
  });
  if (!releaseCheck.ok) {
    return NextResponse.json({ error: releaseCheck.error }, { status: 400 });
  }
  if (releaseCheck.fileType !== data.fileType) {
    return NextResponse.json(
      { error: `File extension does not match declared type ${data.fileType}.` },
      { status: 400 }
    );
  }

  try {
    const app = await prisma.app.findUnique({ where: { id: data.appId } });
    if (!app) return NextResponse.json({ error: "App not found" }, { status: 404 });

    const { version, file } = await prisma.$transaction(async (tx) => {
      if (data.publishNow) {
        await tx.appVersion.updateMany({
          where: { appId: app.id, isLatest: true },
          data: { isLatest: false },
        });
      }

      const ver = await tx.appVersion.upsert({
        where: {
          appId_versionName: { appId: app.id, versionName: data.versionName },
        },
        update: {
          releaseNotes: data.releaseNotes,
          versionCode: data.versionCode,
          isPublished: data.publishNow,
          isLatest: data.publishNow,
        },
        create: {
          appId: app.id,
          versionName: data.versionName,
          versionCode: data.versionCode,
          releaseNotes: data.releaseNotes,
          isPublished: data.publishNow,
          isLatest: data.publishNow,
        },
      });

      const createdFile = await tx.appFile.create({
        data: {
          versionId: ver.id,
          fileName: data.fileName,
          fileType: releaseCheck.fileType,
          mimeType: releaseCheck.normalizedMimeType,
          sizeBytes: BigInt(data.sizeBytes),
          sha256: data.sha256.toLowerCase(),
          storageKey: data.storageKey,
          isPublic: data.publishNow,
        },
      });

      return { version: ver, file: createdFile };
    });

    let githubSynced = false;
    let githubError: string | null = null;

    if (data.syncToGitHub && app.githubOwner && app.githubRepo) {
      try {
        const fileBuffer = await getObjectBuffer(data.storageKey);
        const gh = await publishAssetToGitHubRelease({
          owner: app.githubOwner,
          repo: app.githubRepo,
          versionName: data.versionName,
          releaseNotes: data.releaseNotes,
          fileName: data.fileName,
          mimeType: releaseCheck.normalizedMimeType,
          fileBuffer,
        });

        await prisma.$transaction([
          prisma.appVersion.update({
            where: { id: version.id },
            data: {
              githubReleaseId: gh.releaseId,
              githubReleaseUrl: gh.releaseUrl,
              githubSyncError: null,
            },
          }),
          prisma.appFile.update({
            where: { id: file.id },
            data: {
              githubAssetId: gh.assetId,
              githubDownloadUrl: gh.downloadUrl,
            },
          }),
        ]);
        githubSynced = true;
      } catch (err) {
        githubError =
          err instanceof Error
            ? err.message
            : "Failed to publish asset to GitHub Release.";
        await prisma.appVersion.update({
          where: { id: version.id },
          data: { githubSyncError: githubError },
        });
      }
    }

    return NextResponse.json(
      { fileId: file.id, versionId: version.id, githubSynced, githubError },
      { status: 201 }
    );
  } catch (err) {
    return handlePrismaError(err, "Could not finalize upload.");
  }
}
