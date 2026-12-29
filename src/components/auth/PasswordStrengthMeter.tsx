"use client";

import { evaluatePasswordStrength } from "@/lib/passwords-client";

export function PasswordStrengthMeter({ password }: { password: string }) {
  if (!password) return null;
  const { score, label } = evaluatePasswordStrength(password);
  const pct = Math.min(100, Math.round((score / 5) * 100));
  const barColor =
    score <= 1
      ? "bg-clay"
      : score === 2
      ? "bg-clay-400"
      : score <= 4
      ? "bg-teal-400"
      : "bg-teal";

  return (
    <div className="mt-2 space-y-1">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-graphite/10">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-[11px] text-graphite-400">
        <span>Strength: <strong className="text-graphite-600">{label}</strong></span>
        <span className="font-mono">8+ chars, letter + number</span>
      </div>
    </div>
  );
}
