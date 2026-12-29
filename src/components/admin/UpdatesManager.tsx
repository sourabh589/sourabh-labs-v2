"use client";

import { useState, type FormEvent } from "react";
import { Trash2, Upload } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

interface ReleaseItem {
  id: string;
  platform: string;
  version: string;
  notes: string;
  downloadUrl: string;
  createdAt: string;
}

export function UpdatesManager({ initialReleases }: { initialReleases: ReleaseItem[] }) {
  const [releases, setReleases] = useState<ReleaseItem[]>(initialReleases);
  const [platform, setPlatform] = useState<"windows" | "android">("windows");
  const [version, setVersion] = useState("1.2.1");
  const [notes, setNotes] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ReleaseItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function handlePush(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, version, notes, downloadUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: "error", text: data.error || "Failed to publish update." });
      } else {
        setReleases((prev) => [data.release, ...prev]);
        setNotes("");
        setDownloadUrl("");
        setMsg({ type: "ok", text: "Update published live." });
      }
    } catch {
      setMsg({ type: "error", text: "Network error." });
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/updates?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setReleases((prev) => prev.filter((r) => r.id !== deleteTarget.id));
        setMsg({ type: "ok", text: "Release deleted." });
      } else {
        setMsg({ type: "error", text: "Could not delete release." });
      }
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <form onSubmit={handlePush} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="glass-label">Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as "windows" | "android")}
                className="glass-input"
              >
                <option value="windows">Windows (.EXE)</option>
                <option value="android">Android (.APK)</option>
              </select>
            </div>
            <div>
              <label className="glass-label">Version (semver)</label>
              <input
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                required
                placeholder="1.2.1"
                className="glass-input font-mono"
              />
            </div>
          </div>

          <div>
            <label className="glass-label">Download URL (https://)</label>
            <input
              type="url"
              value={downloadUrl}
              onChange={(e) => setDownloadUrl(e.target.value)}
              placeholder="https://github.com/sourabh589/.../MuseConnect-Setup-1.2.1.exe"
              required
              className="glass-input"
            />
          </div>

          <div>
            <label className="glass-label">Release Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="What's new in this release?"
              className="glass-input"
            />
          </div>

          {msg && (
            <p
              className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                msg.type === "ok"
                  ? "bg-teal/10 text-teal-800"
                  : "bg-clay/10 text-clay-700"
              }`}
            >
              {msg.text}
            </p>
          )}

          <GlassButton type="submit" disabled={busy}>
            <Upload className="h-4 w-4" />
            {busy ? "Publishing..." : "Push Update Live"}
          </GlassButton>
        </form>
      </GlassCard>

      <div className="space-y-3">
        {releases.length === 0 ? (
          <GlassCard className="p-8 text-center text-sm text-graphite-500">
            No updates published yet.
          </GlassCard>
        ) : (
          releases.map((r) => (
            <GlassCard
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="glass-badge-teal font-mono uppercase">
                    {r.platform} v{r.version}
                  </span>
                </div>
                <p className="text-sm text-graphite-600">
                  {r.notes || "No release notes"}
                </p>
                <p className="max-w-lg truncate font-mono text-xs text-teal">
                  {r.downloadUrl}
                </p>
              </div>
              <GlassButton
                variant="danger"
                size="sm"
                onClick={() => setDeleteTarget(r)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </GlassButton>
            </GlassCard>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Release"
        message={`Delete ${deleteTarget?.platform.toUpperCase()} v${deleteTarget?.version}? Users checking for updates will receive the next latest version.`}
        confirmLabel="Delete Release"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
