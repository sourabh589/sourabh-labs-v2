import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata = { title: "Reset password" };

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center py-6">
      <Suspense fallback={null}>
        <ResetPasswordForm scope="USER" />
      </Suspense>
    </div>
  );
}
