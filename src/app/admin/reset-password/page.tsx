import { Suspense } from "react";
import { AmbientBackdrop } from "@/components/glass/AmbientBackdrop";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata = { title: "Reset Admin Password" };

export default function AdminResetPasswordPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center p-6">
      <AmbientBackdrop />
      <Suspense fallback={null}>
        <ResetPasswordForm scope="ADMIN" />
      </Suspense>
    </main>
  );
}
