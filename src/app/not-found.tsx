import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { AmbientBackdrop } from "@/components/glass/AmbientBackdrop";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center p-6">
      <AmbientBackdrop />
      <GlassCard strength="strong" className="w-full max-w-md p-8 text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-teal">
          404 · Not Found
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-graphite">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-graphite-500">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <GlassButton href="/">Back home</GlassButton>
          <GlassButton variant="secondary" href="/apps">
            Browse apps
          </GlassButton>
        </div>
      </GlassCard>
    </main>
  );
}
