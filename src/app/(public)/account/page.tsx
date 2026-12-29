import { prisma } from "@/lib/prisma";
import { requireUserOrRedirect } from "@/lib/auth";
import { AccountDashboard } from "@/components/auth/AccountDashboard";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Profile" };

export default async function AccountPage() {
  const session = await requireUserOrRedirect();

  const user = await prisma.user.findUnique({
    where: { id: session.user!.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      twoFactorEnabled: true,
      createdAt: true,
      _count: {
        select: {
          recoveryCodes: { where: { usedAt: null } },
          roadmapVotes: true,
        },
      },
    },
  });

  if (!user) {
    await requireUserOrRedirect();
    return null;
  }

  return (
    <AccountDashboard
      initialUser={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        twoFactorEnabled: user.twoFactorEnabled,
        unusedRecoveryCodes: user._count.recoveryCodes,
        roadmapVotes: user._count.roadmapVotes,
        createdAt: user.createdAt.toISOString(),
      }}
    />
  );
}
