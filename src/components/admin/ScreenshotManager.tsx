"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

export interface ScreenshotItem {
  id: string;
  url: string;
  altText: string;
  caption: string | null;
  sortOrder: number;
}

export function ScreenshotManager({
  appId,
  initialScreenshots,
}: {
  appId: string;
  initialScreenshots: ScreenshotItem[];
}) {
  const [items, setItems] = useState<ScreenshotItem[]>(initialScreenshots);
  const [file, setFile] = useState<File | null>(null);
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ScreenshotItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function handleUpload(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    setMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("altText", altText.trim());
      formData.append("caption", caption.trim());

      const res = await fetch(`/api/apps/${appId}/screenshots`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: "error", text: data.error || "Upload failed." });
      } else {
        setItems((prev) => [...prev, data.screenshot]);
        setFile(null);
        setAltText("");
        setCaption("");
        setMsg({ type: "ok", text: "Screenshot uploaded." });
      }
    } catch {
      setMsg({ type: "error", text: "Network error during upload." });
    } finally {
      setBusy(false);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= items.length) return;
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(nextIndex, 0, moved);
    setItems(reordered);

    const res = await fetch(`/api/apps/${appId}/screenshots`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: reordered.map((s) => s.id) }),
    });
    if (!res.ok) {
      setItems(items);
      setMsg({ type: "error", text: "Could not save screenshot order." });
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/apps/${appId}/screenshots/${deleteTarget.id}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setItems((prev) => prev.filter((s) => s.id !== deleteTarget.id));
        setMsg({ type: "ok", text: "Screenshot deleted." });
      } else {
        setMsg({ type: "error", text: "Could not delete screenshot." });
      }
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  return (
    <GlassCard className="space-y-5 p-6">
      <div className="border-b border-graphite/10 pb-3">
        <h2 className="font-display text-lg font-bold text-graphite">
          Screenshots ({items.length}/8)
        </h2>
        <p className="text-xs text-graphite-400">
          Upload JPG, PNG, or WebP images (max 2 MB each). Stored in R2 when configured or inline otherwise.
        </p>
      </div>

      <form onSubmit={handleUpload} className="grid gap-3 sm:grid-cols-12">
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-graphite/20 bg-white/55 px-3 py-2.5 text-xs font-semibold text-graphite transition hover:border-teal/40 hover:bg-white sm:col-span-4">
          <ImagePlus className="h-4 w-4 text-teal" />
          <span className="truncate">{file ? file.name : "Choose image..."}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="hidden"
          />
        </label>
        <input
          type="text"
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
          placeholder="Alt text (accessibility)"
          className="glass-input sm:col-span-3"
        />
        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Optional caption"
          className="glass-input sm:col-span-3"
        />
        <GlassButton
          type="submit"
          size="md"
          disabled={busy || !file || items.length >= 8}
          className="sm:col-span-2"
        >
          {busy ? "Uploading..." : "Upload"}
        </GlassButton>
      </form>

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

      {items.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((shot, idx) => (
            <div
              key={shot.id}
              className="overflow-hidden rounded-2xl border border-graphite/10 bg-white/70"
            >
              <img
                src={shot.url}
                alt={shot.altText}
                className="aspect-video w-full object-cover"
              />
              <div className="flex items-center justify-between gap-2 p-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-graphite">
                    {shot.altText}
                  </p>
                  {shot.caption && (
                    <p className="truncate text-[11px] text-graphite-400">
                      {shot.caption}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    aria-label="Move screenshot up"
                    className="rounded-lg border border-graphite/12 p-1.5 text-graphite-500 hover:bg-white disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => move(idx, 1)}
                    aria-label="Move screenshot down"
                    className="rounded-lg border border-graphite/12 p-1.5 text-graphite-500 hover:bg-white disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(shot)}
                    aria-label="Delete screenshot"
                    className="rounded-lg border border-clay/25 bg-clay/10 p-1.5 text-clay hover:bg-clay/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Screenshot"
        message="Remove this screenshot from the app page?"
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </GlassCard>
  );
}
