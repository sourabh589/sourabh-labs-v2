import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { AdminCredentialsCard } from "@/components/admin/AdminCredentialsCard";
import { TwoFactorCard } from "@/components/admin/TwoFactorCard";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await requireAdminOrRedirect();

  const [settings, adminUser] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    prisma.user.findUnique({
      where: { id: session.user!.id },
      select: {
        email: true,
        twoFactorEnabled: true,
        _count: { select: { recoveryCodes: { where: { usedAt: null } } } },
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
          Configuration
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite">
          Settings & Admin Security
        </h1>
        <p className="mt-1 text-sm text-graphite-500">
          Update your admin login email, rotate your Argon2id password, manage 2FA, and edit site defaults.
        </p>
      </div>

      {adminUser && (
        <>
          <AdminCredentialsCard
            initialEmail={adminUser.email}
            twoFactorEnabled={adminUser.twoFactorEnabled}
          />
          <TwoFactorCard
            initialEnabled={adminUser.twoFactorEnabled}
            initialUnusedCodes={adminUser._count.recoveryCodes}
          />
        </>
      )}

      <SettingsForm
        initial={
          settings
            ? {
                siteName: settings.siteName,
                ownerName: settings.ownerName,
                tagline: settings.tagline,
                bio: settings.bio,
                avatarUrl: settings.avatarUrl ?? "",
                contactEmail: settings.contactEmail,
                githubOrgUrl: settings.githubOrgUrl,
                seoTitle: settings.seoTitle,
                seoDescription: settings.seoDescription,
                socialLinks:
                  typeof settings.socialLinks === "object" && settings.socialLinks
                    ? (settings.socialLinks as Record<string, string>)
                    : {},
              }
            : null
        }
      />
    </div>
  );
}
