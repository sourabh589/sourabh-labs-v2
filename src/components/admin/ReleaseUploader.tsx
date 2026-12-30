"use client";

import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, FileCode2, UploadCloud } from "lucide-react";
import { validateReleaseUpload, type ReleaseFileType } from "@/lib/upload-rules";
import { formatFileSize } from "@/lib/app-permissions";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { GlassToggle } from "@/components/glass/GlassToggle";

export interface ExistingVersion {
  id: string;
  versionName: string;
  isLatest: boolean;
  isPublished: boolean;
  githubReleaseUrl: string | null;
  releasedAt: string;
  files: {
    id: string;
    fileName: string;
    fileType: string;
    sizeBytes: string;
    sha256: string;
    downloadCount: number;
  }[];
}

async function computeSha256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function ReleaseUploader({
  appId,
  appSlug,
  versions,
}: {
  appId: string;
  appSlug: string;
  versions: ExistingVersion[];
}) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [fileType, setFileType] = useState<ReleaseFileType | null>(null);
  const [normalizedMime, setNormalizedMime] = useState("");
  const [sha256, setSha256] = useState("");
  const [versionName, setVersionName] = useState("");
  const [releaseNotes, setReleaseNotes] = useState("");
  const [publishNow, setPublishNow] = useState(true);
  const [syncToGitHub, setSyncToGitHub] = useState(true);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<
    "idle" | "hashing" | "uploading" | "syncing" | "done" | "error"
  >("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    const validation = validateReleaseUpload({
      fileName: selected.name,
      mimeType: selected.type,
      sizeBytes: selected.size,
    });
    if (!validation.ok) {
      setFile(null);
      setFileType(null);
      setSha256("");
      setStatus("error");
      setMessage(validation.error);
      e.target.value = "";
      return;
    }

    setFile(selected);
    setFileType(validation.fileType);
    setNormalizedMime(validation.normalizedMimeType);
    setStatus("hashing");
    setMessage(
      selected.size > 150 * 1024 * 1024
        ? "Large file detected — computing SHA-256 checksum may take a moment..."
        : "Computing SHA-256 checksum..."
    );

    try {
      const digest = await computeSha256(selected);
      setSha256(digest);
      setStatus("idle");
      setMessage(null);
    } catch {
      setStatus("error");
      setMessage("Could not compute SHA-256 checksum in this browser.");
    }
  }

  async function handleUpload() {
    if (!file || !fileType || !versionName.trim() || !releaseNotes.trim() || !sha256)
      return;

    try {
      setStatus("uploading");
      setProgress(0);
      setMessage(null);

      const presignRes = await fetch("/api/uploads/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appSlug,
          versionName: versionName.trim(),
          fileName: file.name,
          mimeType: normalizedMime,
          sizeBytes: file.size,
          kind: "BINARY",
        }),
      });
      const presignData = await presignRes.json();
      if (!presignRes.ok) {
        throw new Error(
          typeof presignData.error === "string"
            ? presignData.error
            : "Failed to get signed R2 upload URL."
        );
      }

      const { uploadUrl, storageKey, contentType } = presignData as {
        uploadUrl: string;
        storageKey: string;
        contentType: string;
      };

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", uploadUrl);
        xhr.setRequestHeader("Content-Type", contentType || normalizedMime);
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) {
            setProgress(Math.round((ev.loaded / ev.total) * 100));
          }
        };
        xhr.onload = () =>
          xhr.status < 300 ? resolve() : reject(new Error("R2 upload failed."));
        xhr.onerror = () => reject(new Error("Network error during R2 upload."));
        xhr.send(file);
      });

      setStatus("syncing");
      const completeRes = await fetch("/api/uploads/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appId,
          versionName: versionName.trim(),
          releaseNotes: releaseNotes.trim(),
          fileName: file.name,
          fileType,
          mimeType: contentType || normalizedMime,
          sizeBytes: file.size,
          sha256,
          storageKey,
          publishNow,
          syncToGitHub,
        }),
      });
      const completeData = await completeRes.json();
      if (!completeRes.ok) {
        throw new Error(
          typeof completeData.error === "string"
            ? completeData.error
            : "Could not finalize release."
        );
      }

      setStatus("done");
      setMessage(
        completeData.githubError
          ? `Uploaded to R2, but GitHub sync failed: ${completeData.githubError}`
          : "Release uploaded and verified successfully!"
      );
      setFile(null);
      setSha256("");
      setVersionName("");
      setReleaseNotes("");
      setProgress(0);
      router.refresh();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Upload failed.");
    }
  }

  return (
    <GlassCard className="space-y-5 p-6">
      <div className="border-b border-graphite/10 pb-3">
        <h2 className="font-display text-lg font-bold text-graphite">
          Release Binaries & Versions
        </h2>
        <p className="text-xs text-graphite-400">
          Direct upload to Cloudflare R2 with SHA-256 verification and optional GitHub Release sync (.apk, .exe, .msi).
        </p>
      </div>

      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="glass-label">Version Name *</label>
            <input
              value={versionName}
              onChange={(e) => setVersionName(e.target.value)}
              placeholder="1.4.0"
              className="glass-input font-mono"
            />
          </div>
          <div>
            <label className="glass-label">Release File (.apk / .exe / .msi)</label>
            <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-dashed border-graphite/20 bg-white/60 px-4 py-2.5 text-sm font-medium text-graphite transition hover:border-teal/40 hover:bg-white">
              <FileCode2 className="h-4 w-4 text-teal" />
              <span className="truncate">
                {file ? `${file.name} (${formatFileSize(file.size)})` : "Select release binary..."}
              </span>
              <input
                type="file"
                accept=".apk,.exe,.msi"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {sha256 && (
          <div className="rounded-xl border border-teal/20 bg-teal/[0.05] px-3.5 py-2 font-mono text-[11px] text-teal-900 break-all">
            SHA-256: {sha256}
          </div>
        )}

        <div>
          <label className="glass-label">Release Notes *</label>
          <textarea
            rows={3}
            value={releaseNotes}
            onChange={(e) => setReleaseNotes(e.target.value)}
            placeholder="- What changed in this version?"
            className="glass-input resize-y"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <GlassToggle
            checked={publishNow}
            onChange={setPublishNow}
            label="Publish immediately"
            description="Mark as the latest public download."
          />
          <GlassToggle
            checked={syncToGitHub}
            onChange={setSyncToGitHub}
            label="Sync to GitHub Release"
            description="Attach binary to matching GitHub tag."
          />
        </div>

        {status === "uploading" && (
          <div className="space-y-1">
            <div className="h-2 w-full overflow-hidden rounded-full bg-graphite/10">
              <div
                className="h-full rounded-full bg-teal transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-graphite-500">Uploading to R2… {progress}%</p>
          </div>
        )}

        {message && (
          <div
            className={`flex items-start gap-2 rounded-xl px-4 py-3 text-sm font-medium ${
              status === "error"
                ? "bg-clay/10 text-clay-700"
                : status === "done"
                ? "bg-teal/10 text-teal-800"
                : "bg-graphite/5 text-graphite-600"
            }`}
          >
            {status === "error" ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{message}</span>
          </div>
        )}

        <GlassButton
          onClick={handleUpload}
          disabled={
            !file ||
            !sha256 ||
            !versionName.trim() ||
            releaseNotes.trim().length < 4 ||
            status === "hashing" ||
            status === "uploading" ||
            status === "syncing"
          }
        >
          <UploadCloud className="h-4 w-4" />
          {status === "syncing"
            ? "Finalizing & Syncing..."
            : status === "uploading"
            ? `Uploading ${progress}%`
            : "Upload Release"}
        </GlassButton>
      </div>

      {/* Existing Versions List */}
      {versions.length > 0 && (
        <div className="border-t border-graphite/10 pt-5 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-graphite-400">
            Published Versions ({versions.length})
          </h3>
          {versions.map((ver) => (
            <div
              key={ver.id}
              className="rounded-2xl border border-graphite/10 bg-white/55 p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-graphite">
                    v{ver.versionName}
                  </span>
                  {ver.isLatest && <span className="glass-badge-teal">Latest</span>}
                  {!ver.isPublished && <span className="glass-badge">Draft</span>}
                </div>
                <span className="text-xs text-graphite-400">
                  {new Date(ver.releasedAt).toLocaleDateString()}
                </span>
              </div>
              {ver.files.map((f) => (
                <div
                  key={f.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-canvas/80 px-3 py-2 text-xs"
                >
                  <span className="font-medium text-graphite">
                    {f.fileName} · {f.fileType} · {formatFileSize(BigInt(f.sizeBytes))}
                  </span>
                  <span className="font-mono text-teal">
                    {f.downloadCount} downloads
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
