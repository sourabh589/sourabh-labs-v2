"use client";

import { useState, type FormEvent } from "react";
import { RotateCcw, Save } from "lucide-react";
import type { EditablePageSlug, PageContentData } from "@/lib/page-content";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

export function PagesEditor({ initialPages }: { initialPages: PageContentData[] }) {
  const [pages, setPages] = useState(initialPages);
  const [activeSlug, setActiveSlug] = useState<EditablePageSlug>("about");
  const active = pages.find((p) => p.slug === activeSlug) || pages[0];

  const [title, setTitle] = useState(active.title);
  const [subtitle, setSubtitle] = useState(active.subtitle);
  const [body, setBody] = useState(active.body);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  function switchTab(slug: EditablePageSlug) {
    const next = pages.find((p) => p.slug === slug);
    if (!next) return;
    setActiveSlug(slug);
    setTitle(next.title);
    setSubtitle(next.subtitle);
    setBody(next.body);
    setMsg(null);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/admin/pages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: activeSlug, title, subtitle, body }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setMsg({ type: "error", text: data.error || "Save failed." });
      return;
    }
    setPages((prev) => prev.map((p) => (p.slug === activeSlug ? data.page : p)));
    setMsg({ type: "ok", text: `Saved /${activeSlug}.` });
  }

  async function handleReset() {
    setSaving(true);
    const res = await fetch("/api/admin/pages", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: activeSlug }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      setPages((prev) => prev.map((p) => (p.slug === activeSlug ? data.page : p)));
      setTitle(data.page.title);
      setSubtitle(data.page.subtitle);
      setBody(data.page.body);
      setMsg({ type: "ok", text: `Reset /${activeSlug} to defaults.` });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(["about", "privacy", "terms"] as EditablePageSlug[]).map((slug) => (
          <button
            key={slug}
            type="button"
            onClick={() => switchTab(slug)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition ${
              activeSlug === slug
                ? "bg-teal text-white shadow-sm"
                : "border border-graphite/10 bg-white/60 text-graphite-600 hover:bg-white/90"
            }`}
          >
            {slug}
          </button>
        ))}
      </div>

      <GlassCard className="p-6">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="glass-label">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="glass-input"
              />
            </div>
            <div>
              <label className="glass-label">Subtitle</label>
              <input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="glass-input"
              />
            </div>
          </div>
          <div>
            <label className="glass-label">Content (Markdown supported)</label>
            <textarea
              rows={12}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              className="glass-input font-mono text-xs leading-relaxed"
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
          <div className="flex flex-wrap gap-2.5">
            <GlassButton type="submit" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Page"}
            </GlassButton>
            <GlassButton
              type="button"
              variant="secondary"
              onClick={handleReset}
              disabled={saving}
            >
              <RotateCcw className="h-4 w-4" />
              Reset Default
            </GlassButton>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}
