"use client";

import { useState, type FormEvent } from "react";
import { signOut } from "next-auth/react";
import { KeyRound, MailCheck } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { PasswordStrengthMeter } from "@/components/auth/PasswordStrengthMeter";

export function AdminCredentialsCard({
  initialEmail,
  twoFactorEnabled,
}: {
  initialEmail: string;
  twoFactorEnabled: boolean;
}) {
  const [newEmail, setNewEmail] = useState(initialEmail);
  const [emailPassword, setEmailPassword] = useState("");
  const [email2FA, setEmail2FA] = useState("");
  const [emailMsg, setEmailMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [savingEmail, setSavingEmail] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pw2FA, setPw2FA] = useState("");
  const [pwMsg, setPwMsg] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );
  const [savingPw, setSavingPw] = useState(false);

  async function handleEmailUpdate(e: FormEvent) {
    e.preventDefault();
    setSavingEmail(true);
    setEmailMsg(null);
    const res = await fetch("/api/admin/email", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        newEmail: newEmail.trim(),
        currentPassword: emailPassword,
        twoFactorCode: email2FA.trim(),
      }),
    });
    const data = await res.json();
    setSavingEmail(false);
    if (!res.ok) {
      setEmailMsg({ type: "error", text: data.error || "Could not update email." });
      return;
    }
    setEmailPassword("");
    setEmail2FA("");
    setEmailMsg({ type: "ok", text: `Admin login email updated to ${data.email}.` });
  }

  async function handlePasswordUpdate(e: FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword !== confirmPassword) {
      setPwMsg({ type: "error", text: "New passwords do not match." });
      return;
    }
    setSavingPw(true);
    const res = await fetch("/api/account/password", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword,
        newPassword,
        twoFactorCode: pw2FA.trim(),
      }),
    });
    const data = await res.json();
    setSavingPw(false);
    if (!res.ok) {
      setPwMsg({ type: "error", text: data.error || "Could not update password." });
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPw2FA("");
    setPwMsg({
      type: "ok",
      text: "Admin password rotated (Argon2id). Redirecting to login...",
    });
    setTimeout(() => signOut({ callbackUrl: "/admin/login" }), 1400);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <GlassCard className="p-6">
        <div className="mb-4 flex items-center gap-3 border-b border-graphite/10 pb-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal/10 text-teal">
            <MailCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-graphite">
              Admin Login Email
            </h2>
            <p className="text-xs text-graphite-400">
              Used for admin login and password reset links.
            </p>
          </div>
        </div>
        <form onSubmit={handleEmailUpdate} className="space-y-3.5">
          <div>
            <label htmlFor="admin-new-email" className="glass-label">
              Admin email
            </label>
            <input
              id="admin-new-email"
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="glass-input"
            />
          </div>
          <div>
            <label htmlFor="admin-email-pw" className="glass-label">
              Current password
            </label>
            <input
              id="admin-email-pw"
              type="password"
              required
              value={emailPassword}
              onChange={(e) => setEmailPassword(e.target.value)}
              className="glass-input"
            />
          </div>
          {twoFactorEnabled && (
            <div>
              <label htmlFor="admin-email-2fa" className="glass-label">
                2FA or Recovery Code
              </label>
              <input
                id="admin-email-2fa"
                type="text"
                required
                value={email2FA}
                onChange={(e) => setEmail2FA(e.target.value)}
                className="glass-input font-mono"
                placeholder="123456 or XXXX-XXXX"
              />
            </div>
          )}
          {emailMsg && (
            <p
              className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                emailMsg.type === "ok"
                  ? "bg-teal/10 text-teal-800"
                  : "bg-clay/10 text-clay-700"
              }`}
            >
              {emailMsg.text}
            </p>
          )}
          <GlassButton type="submit" disabled={savingEmail}>
            {savingEmail ? "Updating..." : "Update Email"}
          </GlassButton>
        </form>
      </GlassCard>

      <GlassCard className="p-6">
        <div className="mb-4 flex items-center gap-3 border-b border-graphite/10 pb-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal/10 text-teal">
            <KeyRound className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-graphite">
              Admin Password
            </h2>
            <p className="text-xs text-graphite-400">
              Stored with Argon2id; invalidates older sessions.
            </p>
          </div>
        </div>
        <form onSubmit={handlePasswordUpdate} className="space-y-3.5">
          <div>
            <label htmlFor="admin-cur-pw" className="glass-label">
              Current password
            </label>
            <input
              id="admin-cur-pw"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="glass-input"
            />
          </div>
          <div>
            <label htmlFor="admin-new-pw" className="glass-label">
              New password
            </label>
            <input
              id="admin-new-pw"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="glass-input"
            />
            <PasswordStrengthMeter password={newPassword} />
          </div>
          <div>
            <label htmlFor="admin-confirm-pw" className="glass-label">
              Confirm new password
            </label>
            <input
              id="admin-confirm-pw"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="glass-input"
            />
          </div>
          {twoFactorEnabled && (
            <div>
              <label htmlFor="admin-pw-2fa" className="glass-label">
                2FA or Recovery Code
              </label>
              <input
                id="admin-pw-2fa"
                type="text"
                required
                value={pw2FA}
                onChange={(e) => setPw2FA(e.target.value)}
                className="glass-input font-mono"
                placeholder="123456 or XXXX-XXXX"
              />
            </div>
          )}
          {pwMsg && (
            <p
              className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                pwMsg.type === "ok"
                  ? "bg-teal/10 text-teal-800"
                  : "bg-clay/10 text-clay-700"
              }`}
            >
              {pwMsg.text}
            </p>
          )}
          <GlassButton type="submit" disabled={savingPw}>
            {savingPw ? "Updating..." : "Update Password"}
          </GlassButton>
        </form>
      </GlassCard>
    </div>
  );
}
