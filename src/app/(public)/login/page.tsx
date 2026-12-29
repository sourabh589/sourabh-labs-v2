import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center py-6">
      <Suspense fallback={null}>
        <LoginForm scope="user" />
      </Suspense>
    </div>
  );
}
