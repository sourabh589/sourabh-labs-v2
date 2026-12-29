"use client";

interface GlassToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}

export function GlassToggle({
  checked,
  onChange,
  label,
  description,
}: GlassToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-2xl border border-graphite/10 bg-white/55 px-4 py-3 text-left transition hover:bg-white/75"
    >
      <div>
        <div className="text-sm font-semibold text-graphite">{label}</div>
        {description && (
          <div className="text-xs text-graphite-400">{description}</div>
        )}
      </div>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked ? "bg-teal" : "bg-graphite/20"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </span>
    </button>
  );
}
