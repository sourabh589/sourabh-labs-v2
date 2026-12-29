"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { ArrowRight, UserPlus } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { BrandMark } from "@/components/brand/BrandMark";
import { PasswordStrengthMeter } from "@/components/auth/PasswordStrengthMeter";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoading(false);
        setError(data.error || "Could not create account.");
        return;
      }

      const signRes = await signIn("credentials", {
        email: email.trim(),
        password,
        totpCode: "",
        scope: "user",
        redirect: false,
      });

      setLoading(false);
      if (signRes?.error) {
        router.push("/login");
        return;
      }
      router.push("/account");
      router.refresh();
    } catch {
      setLoading(false);
      setError("Network error. Please try again.");
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center py-6">
      <GlassCard strength="strong" className="w-full max-w-md p-7 sm:p-9">
        <div className="mb-7 flex flex-col items-center text-center">
          <BrandMark href="/" />
          <h1 className="mt-5 font-display text-2xl font-bold tracking-[-0.03em] text-graphite">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-graphite-500">
            Passwords are encrypted with Argon2id hashing. Delete your profile anytime.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="signup-name" className="glass-label">
              Full name
            </label>
            <input
              id="signup-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="glass-input"
              placeholder="Your name"
            />
          </div>

          <div>
            <label htmlFor="signup-email" className="glass-label">
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="glass-input"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="signup-password" className="glass-label">
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="glass-input"
              placeholder="At least 8 chars, letter + number"
            />
            <PasswordStrengthMeter password={password} />
          </div>

          <div>
            <label htmlFor="signup-confirm" className="glass-label">
              Confirm password
            </label>
            <input
              id="signup-confirm"
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="glass-input"
              placeholder="Repeat password"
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
            <UserPlus className="h-4 w-4" />
            {loading ? "Creating account..." : "Create Account"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </GlassButton>
        </form>

        <p className="mt-6 border-t border-graphite/10 pt-5 text-center text-sm text-graphite-500">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-teal hover:underline">
            Sign in
          </Link>
        </p>
      </GlassCard>
    </div>
  );
}
