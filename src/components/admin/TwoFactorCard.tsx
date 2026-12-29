"use client";

import { useState } from "react";
import { CheckCircle2, Copy, KeyRound, RefreshCw, ShieldCheck } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

export function TwoFactorCard({
  initialEnabled,
  initialUnusedCodes = 0,
}: {
  initialEnabled: boolean;
  initialUnusedCodes?: number;
}) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [unusedCodes, setUnusedCodes] = useState(initialUnusedCodes);
  const [setupSecret, setSetupSecret] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  async function startSetup() {
    setLoading(true);
    setFeedback(null);
    setRecoveryCodes(null);
    const res = await fetch("/api/account/2fa", { method: "POST" });
    setLoading(false);
    if (!res.ok) {
      setFeedback({ type: "error", text: "Could not initialize 2FA setup." });
      return;
    }
    const data = await res.json();
    setSetupSecret(data.secret);
    setQrDataUrl(data.qrDataUrl);
    setCode("");
  }

  async function confirmEnable() {
    if (!code.trim()) return;
    setLoading(true);
    setFeedback(null);
    const res = await fetch("/api/account/2fa", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code.trim() }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setFeedback({ type: "error", text: data.error || "Verification failed." });
      return;
    }
    setEnabled(true);
    setSetupSecret(null);
    setQrDataUrl(null);
    setCode("");
    setRecoveryCodes(data.recoveryCodes || []);
    setUnusedCodes((data.recoveryCodes || []).length);
    setFeedback({
      type: "ok",
      text: "Two-factor authentication is now enabled. Save your recovery codes below!",
    });
  }

  async function regenerateCodes() {
    if (!code.trim()) {
      setFeedback({
        type: "error",
        text: "Enter your current 6-digit code or an existing recovery code first.",
      });
      return;
    }
    setLoading(true);
    setFeedback(null);
    const res = await fetch("/api/account/2fa", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code.trim() }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setFeedback({ type: "error", text: data.error || "Could not regenerate codes." });
      return;
    }
    setRecoveryCodes(data.recoveryCodes || []);
    setUnusedCodes((data.recoveryCodes || []).length);
    setCode("");
    setFeedback({
      type: "ok",
      text: "New recovery codes generated. Previous codes are now invalid.",
    });
  }

  async function handleDisable() {
    if (!code.trim()) return;
    setLoading(true);
    setFeedback(null);
    const res = await fetch("/api/account/2fa", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code.trim() }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setFeedback({ type: "error", text: data.error || "Invalid code." });
      return;
    }
    setEnabled(false);
    setRecoveryCodes(null);
    setUnusedCodes(0);
    setCode("");
    setFeedback({
      type: "ok",
      text: "Two-factor authentication has been reset and disabled.",
    });
  }

  async function copyText(text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <GlassCard className="space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-graphite/10 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal/10 text-teal">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-graphite">
              Two-Factor Authentication (TOTP)
            </h2>
            <p className="text-xs text-graphite-500">
              Includes ±60s clock-drift tolerance and hashed one-time recovery codes.
            </p>
          </div>
        </div>
        <span className={enabled ? "glass-badge-teal" : "glass-badge"}>
          {enabled ? `Enabled · ${unusedCodes} codes left` : "Disabled"}
        </span>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl px-4 py-3 text-sm font-medium ${
            feedback.type === "ok"
              ? "border border-teal/25 bg-teal/8 text-teal-900"
              : "border border-clay/30 bg-clay/10 text-clay-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {recoveryCodes && (
        <div className="rounded-2xl border border-teal/25 bg-white/80 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-graphite">
              <KeyRound className="h-4 w-4 text-teal" />
              Save these one-time recovery codes
            </div>
            <GlassButton
              size="sm"
              variant="secondary"
              onClick={() => copyText(recoveryCodes.join("\n"))}
            >
              <Copy className="h-3.5 w-3.5" />
              {copied ? "Copied" : "Copy all"}
            </GlassButton>
          </div>
          <p className="text-xs text-graphite-500">
            Codes are stored hashed in the database and cannot be viewed again.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {recoveryCodes.map((c) => (
              <code
                key={c}
                className="rounded-xl border border-graphite/10 bg-canvas px-2.5 py-1.5 text-center font-mono text-xs font-semibold text-graphite"
              >
                {c}
              </code>
            ))}
          </div>
        </div>
      )}

      {!enabled && !setupSecret && (
        <GlassButton onClick={startSetup} disabled={loading} size="md">
          <ShieldCheck className="h-4 w-4" />
          {loading ? "Generating..." : "Set up Authenticator App"}
        </GlassButton>
      )}

      {!enabled && setupSecret && (
        <div className="space-y-4">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {qrDataUrl && (
              <div className="shrink-0 rounded-2xl border border-graphite/10 bg-white p-2.5 shadow-sm w-fit">
                <img
                  src={qrDataUrl}
                  alt="Scan this QR code with your authenticator app"
                  className="h-40 w-40"
                />
              </div>
            )}
            <div className="space-y-3 min-w-0 flex-1">
              <p className="text-sm text-graphite-600">
                Scan this QR code with Google Authenticator, Authy, or 1Password — or enter the secret key manually:
              </p>
              <div className="flex items-center gap-2">
                <code className="truncate rounded-xl border border-graphite/10 bg-white/80 px-3 py-2 font-mono text-xs text-graphite">
                  {setupSecret}
                </code>
                <GlassButton
                  size="sm"
                  variant="secondary"
                  onClick={() => copyText(setupSecret)}
                >
                  <Copy className="h-3.5 w-3.5" />
                </GlassButton>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="6-digit code"
                  className="glass-input max-w-[180px] font-mono tracking-[0.2em]"
                />
                <GlassButton onClick={confirmEnable} disabled={loading}>
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm & Enable
                </GlassButton>
              </div>
            </div>
          </div>
        </div>
      )}

      {enabled && (
        <div className="space-y-3">
          <p className="text-xs text-graphite-500">
            Enter a current 6-digit authenticator code (or unused recovery code) to regenerate recovery codes or reset/disable 2FA.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456 or XXXX-XXXX"
              className="glass-input max-w-[220px] font-mono tracking-[0.14em]"
            />
            <GlassButton
              variant="secondary"
              onClick={regenerateCodes}
              disabled={loading || !code.trim()}
            >
              <RefreshCw className="h-4 w-4" />
              New Recovery Codes
            </GlassButton>
            <GlassButton
              variant="danger"
              onClick={handleDisable}
              disabled={loading || !code.trim()}
            >
              Reset / Disable 2FA
            </GlassButton>
          </div>
        </div>
      )}
    </GlassCard>
  );
}
