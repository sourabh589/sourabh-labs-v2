"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { BrandMark } from "@/components/brand/BrandMark";

const ERROR_MESSAGES: Record<string, string> = {
  "2FA_REQUIRED": "Enter your 6-digit authenticator code or an 8-character recovery code.",
  INVALID_2FA:
    "Invalid 2FA or recovery code. Check your authenticator clock and try again.",
  TOO_MANY_ATTEMPTS:
    "Account temporarily locked after 5 failed attempts. Wait 5 minutes or use Forgot Password.",
  ADMIN_ONLY: "This login portal is restricted to administrator accounts.",
  TWO_FACTOR_CONFIG_ERROR:
    "2FA secret decryption failed on the server (check ENCRYPTION_KEY). Use a recovery code or run `npm run admin:reset -- --reset-2fa`.",
  SERVICE_ERROR:
    "Server database error during sign-in. Verify database migrations and connectivity.",
};

export function LoginForm({ scope }: { scope: "user" | "admin" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAdmin = scope === "admin";
  const defaultDest = isAdmin ? "/admin" : "/account";
  const callbackUrl = searchParams.get("callbackUrl");
  const safeDest =
    callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//")
      ? callbackUrl
      : defaultDest;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [needs2FA, setNeeds2FA] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await signIn("credentials", {
        email: email.trim(),
        password,
        totpCode: needs2FA ? totpCode.trim() : "",
        scope,
        redirect: false,
      });

      setLoading(false);
      const code = res?.code || res?.error || "";

      if (code === "2FA_REQUIRED") {
        setNeeds2FA(true);
        return;
      }
      if (code && ERROR_MESSAGES[code]) {
        setError(ERROR_MESSAGES[code]);
        if (code === "INVALID_2FA") setNeeds2FA(true);
        return;
      }
      if (res?.error) {
        setError("Incorrect email or password. Please try again.");
        return;
      }

      router.push(safeDest);
      router.refresh();
    } catch {
      setLoading(false);
      setError("Too many requests or network error. Please try again shortly.");
    }
  }

  return (
    <GlassCard strength="strong" className="w-full max-w-md p-7 sm:p-9">
      <div className="mb-7 flex flex-col items-center text-center">
        <BrandMark href="/" />
        <h1 className="mt-5 font-display text-2xl font-bold tracking-[-0.03em] text-graphite">
          {isAdmin ? "Admin Sign In" : "Welcome back"}
        </h1>
        <p className="mt-1.5 text-sm text-graphite-500">
          {isAdmin
            ? "Manage apps, releases, pages, and user security."
            : "Sign in to manage your profile, votes, and preferences."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor={`${scope}-email`} className="glass-label">
            Email address
          </label>
          <input
            id={`${scope}-email`}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="glass-input"
            placeholder={isAdmin ? "admin@sourabhlabs.dev" : "you@example.com"}
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor={`${scope}-password`} className="glass-label !mb-0">
              Password
            </label>
            <Link
              href={isAdmin ? "/admin/forgot-password" : "/forgot-password"}
              className="text-xs font-medium text-teal hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id={`${scope}-password`}
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="glass-input"
            placeholder="••••••••••••"
          />
        </div>

        {needs2FA && (
          <div className="rounded-2xl border border-teal/20 bg-teal/5 p-4">
            <label
              htmlFor={`${scope}-2fa`}
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-teal-800"
            >
              <ShieldCheck className="h-4 w-4" /> 2FA or Recovery Code
            </label>
            <input
              id={`${scope}-2fa`}
              type="text"
              autoComplete="one-time-code"
              required
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value)}
              className="glass-input font-mono tracking-[0.18em]"
              placeholder="123456 or XXXX-XXXX"
            />
            <p className="mt-1.5 flex items-center gap-1 text-[11px] text-graphite-400">
              <KeyRound className="h-3 w-3" /> Spaces and hyphens are ignored automatically.
            </p>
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
          <Lock className="h-4 w-4" />
          {loading ? "Signing in..." : needs2FA ? "Verify & Sign In" : "Sign In"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </GlassButton>
      </form>

      <div className="mt-6 border-t border-graphite/10 pt-5 text-center text-sm text-graphite-500">
        {isAdmin ? (
          <Link href="/" className="font-medium text-teal hover:underline">
            ← Return to public site
          </Link>
        ) : (
          <>
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-semibold text-teal hover:underline">
              Create one
            </Link>
          </>
        )}
      </div>
    </GlassCard>
  );
}
