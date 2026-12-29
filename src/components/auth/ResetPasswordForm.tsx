"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, KeyRound, ShieldCheck } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { BrandMark } from "@/components/brand/BrandMark";
import { PasswordStrengthMeter } from "@/components/auth/PasswordStrengthMeter";

export function ResetPasswordForm({ scope }: { scope: "USER" | "ADMIN" }) {
  const isAdmin = scope === "ADMIN";
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [needs2FA, setNeeds2FA] = useState(false);
  const [resetTwoFactor, setResetTwoFactor] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError("Missing reset token. Please request a new reset link.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          newPassword,
          twoFactorCode: twoFactorCode.trim(),
          resetTwoFactor: isAdmin && resetTwoFactor,
        }),
      });
      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        if (data.needs2FA) setNeeds2FA(true);
        setError(data.error || "Could not reset password.");
        return;
      }

      setDone(true);
    } catch {
      setLoading(false);
      setError("Network error. Please try again.");
    }
  }

  return (
    <GlassCard strength="strong" className="w-full max-w-md p-7 sm:p-9">
      <div className="mb-7 flex flex-col items-center text-center">
        <BrandMark href="/" />
        <h1 className="mt-5 font-display text-2xl font-bold tracking-[-0.03em] text-graphite">
          Set a new password
        </h1>
        <p className="mt-1.5 text-sm text-graphite-500">
          Your new password is stored using Argon2id hashing and old sessions are signed out automatically.
        </p>
      </div>

      {done ? (
        <div className="space-y-4 text-center">
          <div className="rounded-2xl border border-teal/25 bg-teal/8 p-4 text-sm text-teal-900">
            <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-teal" />
            <p className="font-semibold">Password updated successfully.</p>
            {isAdmin && resetTwoFactor && (
              <p className="mt-1 text-xs text-graphite-600">
                2FA was reset — please enable it again in Admin Settings.
              </p>
            )}
          </div>
          <GlassButton
            href={isAdmin ? "/admin/login" : "/login"}
            variant="primary"
            className="w-full"
          >
            Continue to Sign In
          </GlassButton>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="new-password" className="glass-label">
              New password
            </label>
            <input
              id="new-password"
              type="password"
              required
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="glass-input"
              placeholder="At least 8 chars, letter + number"
            />
            <PasswordStrengthMeter password={newPassword} />
          </div>

          <div>
            <label htmlFor="confirm-password" className="glass-label">
              Confirm password
            </label>
            <input
              id="confirm-password"
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="glass-input"
              placeholder="Repeat new password"
            />
          </div>

          {(needs2FA || isAdmin) && (
            <div className="rounded-2xl border border-teal/20 bg-teal/5 p-4 space-y-2.5">
              <label
                htmlFor="reset-2fa"
                className="flex items-center gap-1.5 text-xs font-semibold text-teal-800"
              >
                <ShieldCheck className="h-4 w-4" />
                {needs2FA
                  ? "2FA or Recovery Code (Required)"
                  : "2FA or Recovery Code (if 2FA is enabled)"}
              </label>
              <input
                id="reset-2fa"
                type="text"
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value)}
                required={needs2FA}
                className="glass-input font-mono tracking-[0.15em]"
                placeholder="123456 or XXXX-XXXX"
              />
              {isAdmin && (
                <label className="flex items-center gap-2 text-xs text-graphite-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={resetTwoFactor}
                    onChange={(e) => setResetTwoFactor(e.target.checked)}
                    className="rounded border-graphite/25 accent-teal"
                  />
                  Reset my 2FA configuration after verifying
                </label>
              )}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-clay/30 bg-clay/10 px-4 py-3 text-sm font-medium text-clay-700"
            >
              {error}
            </div>
          )}

          <GlassButton
            type="submit"
            variant="primary"
            size="lg"
            disabled={loading}
            className="w-full"
          >
            <KeyRound className="h-4 w-4" />
            {loading ? "Updating..." : "Update Password"}
          </GlassButton>
        </form>
      )}

      <div className="mt-5 border-t border-graphite/10 pt-4 text-center text-sm">
        <Link
          href={isAdmin ? "/admin/login" : "/login"}
          className="font-medium text-teal hover:underline"
        >
          ← Back to sign in
        </Link>
      </div>
    </GlassCard>
  );
}
