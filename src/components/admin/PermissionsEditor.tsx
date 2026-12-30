"use client";

import { useState } from "react";
import { Plus, ShieldCheck, Trash2 } from "lucide-react";
import {
  COMMON_ANDROID_PERMISSIONS,
  type AppPermission,
} from "@/lib/app-permissions";
import { GlassButton } from "@/components/glass/GlassButton";

interface PermissionsEditorProps {
  value: AppPermission[];
  onChange: (next: AppPermission[]) => void;
}

export function PermissionsEditor({ value, onChange }: PermissionsEditorProps) {
  const [name, setName] = useState("");
  const [reason, setReason] = useState("");
  const [required, setRequired] = useState(true);

  function addCustom() {
    const cleanName = name.trim();
    const cleanReason = reason.trim();
    if (cleanName.length < 2 || cleanReason.length < 3) return;
    if (value.some((p) => p.name.toLowerCase() === cleanName.toLowerCase())) return;
    onChange([...value, { name: cleanName, reason: cleanReason, required }]);
    setName("");
    setReason("");
    setRequired(true);
  }

  function addPreset(preset: (typeof COMMON_ANDROID_PERMISSIONS)[number]) {
    if (value.some((p) => p.name === preset.name)) return;
    onChange([
      ...value,
      { name: preset.name, reason: preset.suggestedReason, required: true },
    ]);
  }

  function removeAt(idx: number) {
    onChange(value.filter((_, i) => i !== idx));
  }

  function toggleRequired(idx: number) {
    onChange(
      value.map((item, i) =>
        i === idx ? { ...item, required: !item.required } : item
      )
    );
  }

  function updateReason(idx: number, nextReason: string) {
    onChange(
      value.map((item, i) => (i === idx ? { ...item, reason: nextReason } : item))
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-graphite-500">
        <ShieldCheck className="h-4 w-4 text-teal" />
        Permissions Disclosure ({value.length})
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap gap-1.5">
        {COMMON_ANDROID_PERMISSIONS.slice(0, 8).map((preset) => {
          const added = value.some((p) => p.name === preset.name);
          return (
            <button
              key={preset.name}
              type="button"
              disabled={added}
              onClick={() => addPreset(preset)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                added
                  ? "border border-teal/20 bg-teal/10 text-teal-800 opacity-65 cursor-default"
                  : "border border-graphite/12 bg-white/65 text-graphite-600 hover:border-teal/35 hover:text-teal"
              }`}
            >
              {added ? "✓ " : "+ "}
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Existing Permissions List */}
      {value.length > 0 && (
        <div className="space-y-2">
          {value.map((perm, idx) => (
            <div
              key={perm.name}
              className="flex flex-col gap-2 rounded-2xl border border-graphite/10 bg-white/60 p-3 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <code className="truncate font-mono text-xs font-semibold text-graphite">
                    {perm.name}
                  </code>
                  <button
                    type="button"
                    onClick={() => toggleRequired(idx)}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      perm.required
                        ? "bg-teal/12 text-teal-800"
                        : "bg-graphite/10 text-graphite-500"
                    }`}
                  >
                    {perm.required ? "Required" : "Optional"}
                  </button>
                </div>
                <input
                  type="text"
                  value={perm.reason}
                  onChange={(e) => updateReason(idx, e.target.value)}
                  className="glass-input !rounded-xl !py-1.5 text-xs"
                  placeholder="Why this permission is needed..."
                />
              </div>
              <button
                type="button"
                onClick={() => removeAt(idx)}
                aria-label={`Remove ${perm.name}`}
                className="self-end rounded-xl border border-clay/25 bg-clay/10 p-2 text-clay hover:bg-clay/20 sm:self-center"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Custom Add Row */}
      <div className="grid gap-2.5 rounded-2xl border border-dashed border-graphite/15 bg-white/40 p-3 sm:grid-cols-12">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Permission name (e.g. Local Wi-Fi)"
          className="glass-input !py-2 text-xs sm:col-span-4"
        />
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Short reason shown to users"
          className="glass-input !py-2 text-xs sm:col-span-5"
        />
        <div className="flex items-center justify-between gap-2 sm:col-span-3">
          <label className="flex items-center gap-1.5 text-[11px] font-medium text-graphite-600">
            <input
              type="checkbox"
              checked={required}
              onChange={(e) => setRequired(e.target.checked)}
              className="accent-teal"
            />
            Req
          </label>
          <GlassButton
            size="sm"
            variant="secondary"
            onClick={addCustom}
            disabled={name.trim().length < 2 || reason.trim().length < 3}
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </GlassButton>
        </div>
      </div>
    </div>
  );
}
