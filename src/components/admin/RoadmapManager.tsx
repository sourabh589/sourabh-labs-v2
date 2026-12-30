"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { QUARTER_OPTIONS, getPlatformLabel } from "@/lib/app-status";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

export interface RoadmapAdminItem {
  id: string;
  appId: string | null;
  appName: string | null;
  title: string;
  description: string;
  platform: "ANDROID" | "WINDOWS" | "CROSS_PLATFORM";
  status: "PLANNED" | "IN_PROGRESS" | "RELEASED";
  targetQuarter: string;
  sortOrder: number;
  upvoteCount: number;
}

export interface RoadmapAppOption {
  id: string;
  name: string;
}

const EMPTY_FORM = {
  appId: "",
  title: "",
  description: "",
  platform: "ANDROID" as RoadmapAdminItem["platform"],
  status: "PLANNED" as RoadmapAdminItem["status"],
  targetQuarter: "Q1 2027",
  sortOrder: 0,
};

export function RoadmapManager({
  initialItems,
  apps,
}: {
  initialItems: RoadmapAdminItem[];
  apps: RoadmapAppOption[];
}) {
  const [items, setItems] = useState<RoadmapAdminItem[]>(initialItems);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RoadmapAdminItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  function startEdit(item: RoadmapAdminItem) {
    setEditingId(item.id);
    setForm({
      appId: item.appId ?? "",
      title: item.title,
      description: item.description,
      platform: item.platform,
      status: item.status,
      targetQuarter: item.targetQuarter,
      sortOrder: item.sortOrder,
    });
    setMsg(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);

    const payload = {
      appId: form.appId || null,
      title: form.title.trim(),
      description: form.description.trim(),
      platform: form.platform,
      status: form.status,
      targetQuarter: form.targetQuarter.trim(),
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      const res = await fetch(
        editingId ? `/api/roadmap/${editingId}` : "/api/roadmap",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      setBusy(false);

      if (!res.ok) {
        setMsg({
          type: "error",
          text: "Check all fields (title min 3 chars, description min 8 chars).",
        });
        return;
      }

      const appName =
        apps.find((a) => a.id === data.item.appId)?.name ?? null;
      const mapped: RoadmapAdminItem = {
        id: data.item.id,
        appId: data.item.appId,
        appName,
        title: data.item.title,
        description: data.item.description,
        platform: data.item.platform,
        status: data.item.status,
        targetQuarter: data.item.targetQuarter ?? "",
        sortOrder: data.item.sortOrder,
        upvoteCount: data.item.upvoteCount,
      };

      if (editingId) {
        setItems((prev) => prev.map((it) => (it.id === editingId ? mapped : it)));
        setMsg({ type: "ok", text: "Roadmap item updated." });
      } else {
        setItems((prev) => [mapped, ...prev]);
        setMsg({ type: "ok", text: "Roadmap item created." });
      }
      resetForm();
    } catch {
      setBusy(false);
      setMsg({ type: "error", text: "Network error." });
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/roadmap/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setItems((prev) => prev.filter((it) => it.id !== deleteTarget.id));
        if (editingId === deleteTarget.id) resetForm();
        setMsg({ type: "ok", text: "Roadmap item deleted." });
      } else {
        setMsg({ type: "error", text: "Could not delete roadmap item." });
      }
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <div className="mb-4 flex items-center justify-between border-b border-graphite/10 pb-3">
          <h2 className="font-display text-lg font-bold text-graphite">
            {editingId ? "Edit Roadmap Item" : "Add Roadmap Item"}
          </h2>
          {editingId && (
            <GlassButton size="sm" variant="ghost" onClick={resetForm}>
              <X className="h-4 w-4" />
              Cancel Edit
            </GlassButton>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="glass-label">Title *</label>
              <input
                required
                minLength={3}
                maxLength={120}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="glass-input"
                placeholder="e.g. Offline lyric editor"
              />
            </div>
            <div>
              <label className="glass-label">Linked App (optional)</label>
              <select
                value={form.appId}
                onChange={(e) => setForm({ ...form, appId: e.target.value })}
                className="glass-input"
              >
                <option value="">General / Studio-wide</option>
                {apps.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="glass-label">Description *</label>
            <textarea
              required
              minLength={8}
              maxLength={2000}
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="glass-input resize-y"
              placeholder="Explain what this upcoming feature delivers."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="glass-label">Platform</label>
              <select
                value={form.platform}
                onChange={(e) =>
                  setForm({
                    ...form,
                    platform: e.target.value as RoadmapAdminItem["platform"],
                  })
                }
                className="glass-input"
              >
                <option value="ANDROID">Android</option>
                <option value="WINDOWS">Windows</option>
                <option value="CROSS_PLATFORM">Cross-Platform</option>
              </select>
            </div>
            <div>
              <label className="glass-label">Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as RoadmapAdminItem["status"],
                  })
                }
                className="glass-input"
              >
                <option value="PLANNED">Planned</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RELEASED">Released</option>
              </select>
            </div>
            <div>
              <label className="glass-label">Target Quarter</label>
              <select
                value={form.targetQuarter}
                onChange={(e) =>
                  setForm({ ...form, targetQuarter: e.target.value })
                }
                className="glass-input"
              >
                <option value="">None</option>
                {QUARTER_OPTIONS.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="glass-label">Sort Order</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({ ...form, sortOrder: Number(e.target.value) })
                }
                className="glass-input font-mono"
              />
            </div>
          </div>

          {msg && (
            <p
              className={`rounded-xl px-4 py-2.5 text-sm font-medium ${
                msg.type === "ok"
                  ? "bg-teal/10 text-teal-800"
                  : "bg-clay/10 text-clay-700"
              }`}
            >
              {msg.text}
            </p>
          )}

          <GlassButton type="submit" disabled={busy}>
            {editingId ? (
              <Save className="h-4 w-4" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            {busy
              ? "Saving..."
              : editingId
              ? "Update Item"
              : "Add Roadmap Item"}
          </GlassButton>
        </form>
      </GlassCard>

      <div className="space-y-3">
        {items.length === 0 ? (
          <GlassCard className="p-8 text-center text-sm text-graphite-500">
            No roadmap items yet. Add one above.
          </GlassCard>
        ) : (
          items.map((item) => (
            <GlassCard
              key={item.id}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-graphite-400">
                  <span
                    className={
                      item.status === "IN_PROGRESS"
                        ? "glass-badge-teal"
                        : item.status === "PLANNED"
                        ? "glass-badge-clay"
                        : "glass-badge"
                    }
                  >
                    {item.status.replace("_", " ")}
                  </span>
                  <span>{getPlatformLabel(item.platform)}</span>
                  {item.targetQuarter && <span>· {item.targetQuarter}</span>}
                  {item.appName && <span>· {item.appName}</span>}
                </div>
                <h3 className="font-display text-base font-bold text-graphite">
                  {item.title}
                </h3>
                <p className="text-sm text-graphite-500">{item.description}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="rounded-xl bg-teal/10 px-3 py-1.5 font-mono text-xs font-bold text-teal-800">
                  {item.upvoteCount} votes
                </span>
                <GlassButton
                  size="sm"
                  variant="secondary"
                  onClick={() => startEdit(item)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </GlassButton>
                <GlassButton
                  size="sm"
                  variant="danger"
                  onClick={() => setDeleteTarget(item)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </GlassButton>
              </div>
            </GlassCard>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Roadmap Item"
        message={`Delete "${deleteTarget?.title}" and its votes permanently?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
