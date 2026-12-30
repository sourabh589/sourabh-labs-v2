"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, ImagePlus, Save, Trash2 } from "lucide-react";
import type { AppPermission } from "@/lib/app-permissions";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { GlassToggle } from "@/components/glass/GlassToggle";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { PermissionsEditor } from "@/components/admin/PermissionsEditor";

export interface AppFormInitial {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  features: string[];
  platform: "ANDROID" | "WINDOWS" | "CROSS_PLATFORM";
  status: "DRAFT" | "PUBLISHED" | "COMING_SOON" | "ARCHIVED";
  tags: string[];
  iconUrl: string;
  latestVersion: string;
  latestChangelog: string;
  minOsVersion: string;
  fileSizeLabel: string;
  permissions: AppPermission[];
  githubRepoUrl: string;
  playStoreUrl: string;
  privacyPolicyUrl: string;
  featured: boolean;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function AppForm({ initial }: { initial?: AppFormInitial }) {
  const router = useRouter();
  const isEdit = Boolean(initial?.id);

  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [shortDescription, setShortDescription] = useState(
    initial?.shortDescription ?? ""
  );
  const [fullDescription, setFullDescription] = useState(
    initial?.fullDescription ?? ""
  );
  const [featuresText, setFeaturesText] = useState(
    (initial?.features ?? []).join("\n")
  );
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(", "));
  const [platform, setPlatform] = useState<AppFormInitial["platform"]>(
    initial?.platform ?? "ANDROID"
  );
  const [status, setStatus] = useState<AppFormInitial["status"]>(
    initial?.status ?? "DRAFT"
  );
  const [iconUrl, setIconUrl] = useState(initial?.iconUrl ?? "");
  const [latestVersion, setLatestVersion] = useState(initial?.latestVersion ?? "");
  const [latestChangelog, setLatestChangelog] = useState(
    initial?.latestChangelog ?? ""
  );
  const [minOsVersion, setMinOsVersion] = useState(initial?.minOsVersion ?? "");
  const [fileSizeLabel, setFileSizeLabel] = useState(initial?.fileSizeLabel ?? "");
  const [permissions, setPermissions] = useState<AppPermission[]>(
    initial?.permissions ?? []
  );
  const [githubRepoUrl, setGithubRepoUrl] = useState(initial?.githubRepoUrl ?? "");
  const [playStoreUrl, setPlayStoreUrl] = useState(initial?.playStoreUrl ?? "");
  const [privacyPolicyUrl, setPrivacyPolicyUrl] = useState(
    initial?.privacyPolicyUrl ?? ""
  );
  const [featured, setFeatured] = useState(initial?.featured ?? false);

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function handleNameChange(val: string) {
    setName(val);
    if (!isEdit && !slugTouched) {
      setSlug(slugify(val));
    }
  }

  function handleIconFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMsg({ type: "error", text: "Icon must be a JPG, PNG, or WebP image." });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setMsg({ type: "error", text: "Icon file must be under 2 MB." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setIconUrl(reader.result);
        setMsg(null);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);

    const payload = {
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      shortDescription: shortDescription.trim(),
      fullDescription: fullDescription.trim(),
      features: featuresText
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length >= 2),
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      platform,
      status,
      iconUrl: iconUrl.trim(),
      latestVersion: latestVersion.trim(),
      latestChangelog: latestChangelog.trim(),
      minOsVersion: minOsVersion.trim(),
      fileSizeLabel: fileSizeLabel.trim(),
      permissions,
      githubRepoUrl: githubRepoUrl.trim(),
      playStoreUrl: playStoreUrl.trim(),
      privacyPolicyUrl: privacyPolicyUrl.trim(),
      featured,
    };

    try {
      const res = await fetch(
        isEdit ? `/api/apps/${initial!.id}` : "/api/apps",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      setSaving(false);

      if (!res.ok) {
        const firstFieldErr =
          typeof data.error === "object" && data.error?.fieldErrors
            ? Object.entries(data.error.fieldErrors)
                .flatMap(([k, v]) =>
                  Array.isArray(v) && v[0] ? [`${k}: ${v[0]}`] : []
                )[0]
            : null;
        setMsg({
          type: "error",
          text:
            firstFieldErr ||
            (typeof data.error === "string"
              ? data.error
              : "Please check all fields (slug, descriptions, URLs)."),
        });
        return;
      }

      if (!isEdit && data.app?.id) {
        router.push(`/admin/apps/${data.app.id}`);
        router.refresh();
        return;
      }

      setMsg({ type: "ok", text: "App saved and public pages revalidated." });
      router.refresh();
    } catch {
      setSaving(false);
      setMsg({ type: "error", text: "Network error while saving app." });
    }
  }

  async function confirmDelete() {
    if (!initial?.id) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/apps/${initial.id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/admin/apps");
        router.refresh();
      } else {
        setMsg({ type: "error", text: "Could not delete app." });
        setDeleteOpen(false);
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <GlassCard className="p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-graphite/10 pb-4">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-graphite">
            {isEdit ? "App Details" : "Create New App"}
          </h2>
          {isEdit && (
            <div className="flex items-center gap-2">
              <GlassButton
                href={`/apps/${initial!.slug}`}
                variant="secondary"
                size="sm"
                external
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Live Page
              </GlassButton>
              <GlassButton
                variant="danger"
                size="sm"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </GlassButton>
            </div>
          )}
        </div>

        {/* Core Identity */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="app-name" className="glass-label">
              App Name *
            </label>
            <input
              id="app-name"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="glass-input"
              placeholder="e.g. MUSE Music"
            />
          </div>
          <div>
            <label htmlFor="app-slug" className="glass-label">
              URL Slug *
            </label>
            <input
              id="app-slug"
              required
              minLength={2}
              maxLength={80}
              pattern="[a-z0-9-]+"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
              }}
              className="glass-input font-mono"
              placeholder="muse-music"
            />
          </div>

          <div>
            <label htmlFor="app-platform" className="glass-label">
              Platform
            </label>
            <select
              id="app-platform"
              value={platform}
              onChange={(e) =>
                setPlatform(e.target.value as AppFormInitial["platform"])
              }
              className="glass-input"
            >
              <option value="ANDROID">Android</option>
              <option value="WINDOWS">Windows</option>
              <option value="CROSS_PLATFORM">Cross-Platform</option>
            </select>
          </div>
          <div>
            <label htmlFor="app-status" className="glass-label">
              Status
            </label>
            <select
              id="app-status"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as AppFormInitial["status"])
              }
              className="glass-input"
            >
              <option value="DRAFT">Draft (hidden)</option>
              <option value="PUBLISHED">Released (live)</option>
              <option value="COMING_SOON">Coming Soon</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>

        {/* Icon Upload + URL */}
        <div className="flex flex-col gap-4 rounded-2xl border border-graphite/10 bg-white/45 p-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-graphite/10 bg-white shadow-sm">
            {iconUrl ? (
              <img
                src={iconUrl}
                alt="App icon preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <ImagePlus className="h-6 w-6 text-graphite-300" />
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <label htmlFor="app-icon-url" className="glass-label !mb-0">
              Icon URL or Upload (JPG / PNG / WebP, max 2 MB)
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id="app-icon-url"
                value={iconUrl}
                onChange={(e) => setIconUrl(e.target.value)}
                className="glass-input min-w-0 flex-1"
                placeholder="/images/apps/my-app/icon.jpg or https://..."
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-graphite/12 bg-white/80 px-3.5 py-2 text-xs font-semibold text-graphite transition hover:bg-white">
                <ImagePlus className="h-3.5 w-3.5 text-teal" />
                Upload
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleIconFile}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Descriptions */}
        <div className="space-y-4">
          <div>
            <label htmlFor="app-short" className="glass-label">
              Short Description * (10–220 chars)
            </label>
            <input
              id="app-short"
              required
              minLength={10}
              maxLength={220}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="glass-input"
              placeholder="One-line summary shown on cards and search results."
            />
          </div>
          <div>
            <label htmlFor="app-full" className="glass-label">
              Full Description * (min 20 chars)
            </label>
            <textarea
              id="app-full"
              required
              minLength={20}
              rows={5}
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
              className="glass-input resize-y"
              placeholder="Detailed overview displayed on the app detail page."
            />
          </div>
        </div>

        {/* Features & Tags */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="app-features" className="glass-label">
              Key Features (one per line)
            </label>
            <textarea
              id="app-features"
              rows={4}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="glass-input resize-y"
              placeholder={"Offline-first playback\nSynced lyrics\nZero tracking"}
            />
          </div>
          <div className="space-y-4">
            <div>
              <label htmlFor="app-tags" className="glass-label">
                Tags (comma-separated)
              </label>
              <input
                id="app-tags"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                className="glass-input"
                placeholder="Kotlin, Utility, Offline"
              />
            </div>
            <GlassToggle
              checked={featured}
              onChange={setFeatured}
              label="Featured on homepage"
              description="Highlight this app in the top Featured section."
            />
          </div>
        </div>

        {/* Release Metadata */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="app-ver" className="glass-label">
              Latest Version
            </label>
            <input
              id="app-ver"
              value={latestVersion}
              onChange={(e) => setLatestVersion(e.target.value)}
              className="glass-input font-mono"
              placeholder="1.0.0"
            />
          </div>
          <div>
            <label htmlFor="app-min-os" className="glass-label">
              Minimum OS
            </label>
            <input
              id="app-min-os"
              value={minOsVersion}
              onChange={(e) => setMinOsVersion(e.target.value)}
              className="glass-input"
              placeholder="Android 10+ / Windows 11"
            />
          </div>
          <div>
            <label htmlFor="app-size" className="glass-label">
              File Size Label
            </label>
            <input
              id="app-size"
              value={fileSizeLabel}
              onChange={(e) => setFileSizeLabel(e.target.value)}
              className="glass-input"
              placeholder="18.4 MB"
            />
          </div>
        </div>

        <div>
          <label htmlFor="app-changelog" className="glass-label">
            Latest Changelog (optional)
          </label>
          <textarea
            id="app-changelog"
            rows={3}
            value={latestChangelog}
            onChange={(e) => setLatestChangelog(e.target.value)}
            className="glass-input resize-y"
            placeholder="- Bug fixes and performance improvements"
          />
        </div>

        {/* External Links */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="app-gh" className="glass-label">
              GitHub Repo URL
            </label>
            <input
              id="app-gh"
              type="url"
              value={githubRepoUrl}
              onChange={(e) => setGithubRepoUrl(e.target.value)}
              className="glass-input"
              placeholder="https://github.com/sourabh589/..."
            />
          </div>
          <div>
            <label htmlFor="app-play" className="glass-label">
              Play Store URL
            </label>
            <input
              id="app-play"
              type="url"
              value={playStoreUrl}
              onChange={(e) => setPlayStoreUrl(e.target.value)}
              className="glass-input"
              placeholder="https://play.google.com/..."
            />
          </div>
          <div>
            <label htmlFor="app-privacy" className="glass-label">
              Privacy Policy URL
            </label>
            <input
              id="app-privacy"
              type="url"
              value={privacyPolicyUrl}
              onChange={(e) => setPrivacyPolicyUrl(e.target.value)}
              className="glass-input"
              placeholder="https://sourabhlabs.dev/privacy"
            />
          </div>
        </div>

        {/* Permissions Editor */}
        <div className="border-t border-graphite/10 pt-5">
          <PermissionsEditor value={permissions} onChange={setPermissions} />
        </div>

        {msg && (
          <p
            role="alert"
            className={`rounded-xl px-4 py-3 text-sm font-medium ${
              msg.type === "ok"
                ? "bg-teal/10 text-teal-800"
                : "bg-clay/10 text-clay-700"
            }`}
          >
            {msg.text}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 border-t border-graphite/10 pt-5">
          <GlassButton type="submit" size="lg" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Create App"}
          </GlassButton>
          <GlassButton href="/admin/apps" variant="secondary" size="lg">
            Back to Apps
          </GlassButton>
        </div>
      </form>

      {isEdit && (
        <ConfirmDialog
          open={deleteOpen}
          title="Delete App"
          message={`Permanently delete "${initial!.name}" and all its versions, files, and screenshots?`}
          confirmLabel="Delete App"
          onConfirm={confirmDelete}
          onCancel={() => setDeleteOpen(false)}
          loading={deleting}
        />
      )}
    </GlassCard>
  );
}
