"use client";

import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { AmbientBackdrop } from "@/components/glass/AmbientBackdrop";

export default function ErrorBoundary({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="relative flex min-h-screen items-center justify-center p-6">
      <AmbientBackdrop />
      <GlassCard strength="strong" className="w-full max-w-md p-8 text-center">
        <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-graphite">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-graphite-500">
          An unexpected error occurred while loading this page.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <GlassButton onClick={() => reset()}>Try again</GlassButton>
          <GlassButton variant="secondary" href="/">
            Go home
          </GlassButton>
        </div>
      </GlassCard>
    </main>
  );
}
