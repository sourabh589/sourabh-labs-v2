import { AmbientBackdrop } from "@/components/glass/AmbientBackdrop";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata = { title: "Admin Password Reset" };

export default function AdminForgotPasswordPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center p-6">
      <AmbientBackdrop />
      <ForgotPasswordForm scope="ADMIN" />
    </main>
  );
}
