"use client";

import { useState, type FormEvent } from "react";
import { signOut } from "next-auth/react";
import {
  KeyRound,
  LogOut,
  Save,
  ShieldAlert,
  Trash2,
  UserCircle2,
} from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { GlassModal } from "@/components/glass/GlassModal";
import { PasswordStrengthMeter } from "@/components/auth/PasswordStrengthMeter";
import { TwoFactorCard } from "@/components/admin/TwoFactorCard";

interface AccountUser {
  id: string;
  name: string;
  email: string;
  role: string;
  twoFactorEnabled: boolean;
  unusedRecoveryCodes: number;
  roadmapVotes: number;
  createdAt: string;
}

export function AccountDashboard({ initialUser }: { initialUser: AccountUser }) {
  const [name, setName] = useState(initialUser.name);
  const [profileMsg, setProfileMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [pwMsg, setPwMsg] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );
  const [savingPw, setSavingPw] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    const data = await res.json();
    setSavingProfile(false);
    if (!res.ok) {
      setProfileMsg({ type: "error", text: data.error || "Update failed." });
      return;
    }
    setProfileMsg({ type: "ok", text: "Profile name updated." });
  }

  async function handleChangePassword(e: FormEvent) {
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
        twoFactorCode: twoFactorCode.trim(),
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
    setTwoFactorCode("");
    setPwMsg({
      type: "ok",
      text: "Password updated! Signing you out so you can sign in cleanly...",
    });
    setTimeout(() => {
      signOut({ callbackUrl: "/login" });
    }, 1500);
  }

  async function handleDeleteProfile(e: FormEvent) {
    e.preventDefault();
    setDeleting(true);
    setDeleteError(null);
    const res = await fetch("/api/account/profile", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        password: deletePassword,
        confirmation: deleteConfirmText.trim(),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setDeleting(false);
      setDeleteError(data.error || "Could not delete profile.");
      return;
    }
    await signOut({ callbackUrl: "/" });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-teal">
            Account & Security
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite sm:text-4xl">
            {name || initialUser.name}
          </h1>
          <p className="mt-1 text-sm text-graphite-500">
            {initialUser.email} · Joined{" "}
            {new Date(initialUser.createdAt).toLocaleDateString()} ·{" "}
            {initialUser.roadmapVotes} roadmap vote
            {initialUser.roadmapVotes === 1 ? "" : "s"}
          </p>
        </div>

        <GlassButton
          variant="secondary"
          size="sm"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </GlassButton>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="p-6">
          <div className="mb-4 flex items-center gap-3 border-b border-graphite/10 pb-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal/10 text-teal">
              <UserCircle2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-graphite">
                Profile Details
              </h2>
              <p className="text-xs text-graphite-400">
                Your password is protected with Argon2id hashing.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label htmlFor="acct-name" className="glass-label">
                Display name
              </label>
              <input
                id="acct-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="glass-input"
              />
            </div>

            <div>
              <label className="glass-label">Email</label>
              <input
                type="email"
                disabled
                value={initialUser.email}
                className="glass-input cursor-not-allowed opacity-70"
              />
            </div>

            {profileMsg && (
              <p
                className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  profileMsg.type === "ok"
                    ? "bg-teal/10 text-teal-800"
                    : "bg-clay/10 text-clay-700"
                }`}
              >
                {profileMsg.text}
              </p>
            )}

            <GlassButton type="submit" disabled={savingProfile}>
              <Save className="h-4 w-4" />
              {savingProfile ? "Saving..." : "Save Profile"}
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
                Change Password
              </h2>
              <p className="text-xs text-graphite-400">
                Re-hashes immediately with Argon2id & signs out older sessions.
              </p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-3.5">
            <div>
              <label htmlFor="acct-cur-pw" className="glass-label">
                Current password
              </label>
              <input
                id="acct-cur-pw"
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="glass-input"
              />
            </div>
            <div>
              <label htmlFor="acct-new-pw" className="glass-label">
                New password
              </label>
              <input
                id="acct-new-pw"
                type="password"
                required
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="glass-input"
              />
              <PasswordStrengthMeter password={newPassword} />
            </div>
            <div>
              <label htmlFor="acct-confirm-pw" className="glass-label">
                Confirm new password
              </label>
              <input
                id="acct-confirm-pw"
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="glass-input"
              />
            </div>
            {initialUser.twoFactorEnabled && (
              <div>
                <label htmlFor="acct-pw-2fa" className="glass-label">
                  2FA or Recovery Code
                </label>
                <input
                  id="acct-pw-2fa"
                  type="text"
                  required
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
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
              <KeyRound className="h-4 w-4" />
              {savingPw ? "Updating..." : "Update Password"}
            </GlassButton>
          </form>
        </GlassCard>
      </div>

      <TwoFactorCard
        initialEnabled={initialUser.twoFactorEnabled}
        initialUnusedCodes={initialUser.unusedRecoveryCodes}
      />

      <GlassCard className="border-clay/25 bg-clay/[0.04] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-clay/15 text-clay">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-graphite">
                Delete Profile
              </h2>
              <p className="text-sm text-graphite-500">
                Permanently delete your account, hashed password, 2FA recovery codes, reset tokens, and roadmap votes. This action cannot be undone.
              </p>
            </div>
          </div>
          <GlassButton
            variant="danger"
            size="md"
            onClick={() => {
              setDeletePassword("");
              setDeleteConfirmText("");
              setDeleteError(null);
              setDeleteOpen(true);
            }}
          >
            <Trash2 className="h-4 w-4" />
            Delete my profile
          </GlassButton>
        </div>
      </GlassCard>

      <GlassModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Permanently Delete Account"
      >
        <form onSubmit={handleDeleteProfile} className="space-y-4">
          <p className="text-sm leading-relaxed text-graphite-500">
            This permanently erases <strong>{initialUser.email}</strong> and all linked data. Confirm your password and type{" "}
            <code className="rounded bg-clay/10 px-1.5 py-0.5 font-mono text-xs font-bold text-clay-700">
              DELETE
            </code>{" "}
            below.
          </p>

          <div>
            <label htmlFor="del-pw" className="glass-label">
              Your password
            </label>
            <input
              id="del-pw"
              type="password"
              required
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              className="glass-input"
              placeholder="Enter current password"
            />
          </div>

          <div>
            <label htmlFor="del-confirm" className="glass-label">
              Type DELETE to confirm
            </label>
            <input
              id="del-confirm"
              type="text"
              required
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              className="glass-input font-mono"
              placeholder="DELETE"
            />
          </div>

          {deleteError && (
            <p className="rounded-xl bg-clay/10 px-3.5 py-2.5 text-sm font-medium text-clay-700">
              {deleteError}
            </p>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <GlassButton
              variant="secondary"
              size="sm"
              onClick={() => setDeleteOpen(false)}
              disabled={deleting}
            >
              Cancel
            </GlassButton>
            <GlassButton
              type="submit"
              variant="danger"
              size="sm"
              disabled={deleting || deleteConfirmText.trim() !== "DELETE"}
            >
              <Trash2 className="h-4 w-4" />
              {deleting ? "Deleting..." : "Delete Forever"}
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
}
