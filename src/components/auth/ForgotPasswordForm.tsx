"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Mail } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { BrandMark } from "@/components/brand/BrandMark";

export function ForgotPasswordForm({ scope }: { scope: "USER" | "ADMIN" }) {
  const isAdmin = scope === "ADMIN";
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    message: string;
    devResetUrl?: string;
    devNote?: string;
  } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), scope }),
      });
      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setError(data.error || "Could not process request.");
        return;
      }

      setResult({
        message: data.message,
        devResetUrl: data.devResetUrl,
        devNote: data.devNote,
      });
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
          {isAdmin ? "Admin Password Reset" : "Reset your password"}
        </h1>
        <p className="mt-1.5 text-sm text-graphite-500">
          {isAdmin
            ? "We will send a single-use reset link valid for 15 minutes to your admin email."
            : "Enter your account email and we will send you a secure reset link."}
        </p>
      </div>

      {result ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-teal/25 bg-teal/8 p-4 text-sm text-teal-900">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
              <p className="leading-relaxed">{result.message}</p>
            </div>
          </div>

          {result.devResetUrl && (
            <div className="rounded-2xl border border-clay/25 bg-clay/8 p-4 text-xs text-graphite-600">
              <p className="font-semibold text-clay-700">{result.devNote}</p>
              <Link
                href={result.devResetUrl}
                className="mt-2 block break-all font-mono text-teal underline"
              >
                {result.devResetUrl}
              </Link>
            </div>
          )}

          <GlassButton
            href={isAdmin ? "/admin/login" : "/login"}
            variant="secondary"
            className="w-full"
          >
            Back to Sign In
          </GlassButton>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reset-email" className="glass-label">
              Email address
            </label>
            <input
              id="reset-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="glass-input"
              placeholder={isAdmin ? "admin@sourabhlabs.dev" : "you@example.com"}
            />
          </div>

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
            <Mail className="h-4 w-4" />
            {loading ? "Sending link..." : "Send Reset Link"}
          </GlassButton>
        </form>
      )}

      {isAdmin && (
        <p className="mt-5 rounded-xl bg-graphite/[0.04] px-3.5 py-2.5 text-[11px] leading-relaxed text-graphite-500">
          Locked out without email access? Run{" "}
          <code className="font-mono font-semibold text-graphite">
            npm run admin:reset
          </code>{" "}
          on your server environment to safely reset password and 2FA.
        </p>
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
