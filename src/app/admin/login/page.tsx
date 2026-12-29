import { Suspense } from "react";
import { AmbientBackdrop } from "@/components/glass/AmbientBackdrop";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = { title: "Admin Sign In" };

export default function AdminLoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center p-6">
      <AmbientBackdrop />
      <Suspense fallback={null}>
        <LoginForm scope="admin" />
      </Suspense>
    </main>
  );
}
