"use client";

import { useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

interface SettingsData {
  siteName: string;
  ownerName: string;
  tagline: string;
  bio: string;
  avatarUrl: string;
  contactEmail: string;
  githubOrgUrl: string;
  seoTitle: string;
  seoDescription: string;
  socialLinks: Record<string, string>;
}

const DEFAULTS: SettingsData = {
  siteName: "Sourabh Labs",
  ownerName: "Sourabh Samaddar",
  tagline: "Focused software, built to last.",
  bio: "Independent software developer crafting offline-first Android apps and Windows utilities.",
  avatarUrl: "",
  contactEmail: "admin@sourabhlabs.dev",
  githubOrgUrl: "https://github.com/sourabh589",
  seoTitle: "Sourabh Labs — Focused software, built to last.",
  seoDescription: "Discover Android and Windows apps built by Sourabh Samaddar.",
  socialLinks: { github: "https://github.com/sourabh589" },
};

export function SettingsForm({ initial }: { initial: SettingsData | null }) {
  const [form, setForm] = useState<SettingsData>(initial ?? DEFAULTS);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setMsg({ type: "error", text: "Could not save settings. Check URL formats." });
      return;
    }
    setMsg({ type: "ok", text: `Saved settings for ${data.settings.siteName}.` });
  }

  return (
    <GlassCard className="p-6">
      <h2 className="mb-4 font-display text-lg font-bold text-graphite border-b border-graphite/10 pb-3">
        Public Site Settings
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="glass-label">Site Name</label>
            <input
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="glass-input"
              required
            />
          </div>
          <div>
            <label className="glass-label">Owner Name</label>
            <input
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
              className="glass-input"
              required
            />
          </div>
          <div>
            <label className="glass-label">Contact Email</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="glass-input"
              required
            />
          </div>
          <div>
            <label className="glass-label">GitHub URL</label>
            <input
              type="url"
              value={form.githubOrgUrl}
              onChange={(e) => setForm({ ...form, githubOrgUrl: e.target.value })}
              className="glass-input"
              required
            />
          </div>
        </div>
        <div>
          <label className="glass-label">Tagline</label>
          <input
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="glass-input"
            required
          />
        </div>
        <div>
          <label className="glass-label">Bio</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="glass-input"
            required
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="glass-label">SEO Title</label>
            <input
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="glass-input"
              required
            />
          </div>
          <div>
            <label className="glass-label">SEO Description</label>
            <input
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              className="glass-input"
              required
            />
          </div>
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
        <GlassButton type="submit" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Site Settings"}
        </GlassButton>
      </form>
    </GlassCard>
  );
}
