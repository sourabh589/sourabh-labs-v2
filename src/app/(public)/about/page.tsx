import { getPageContent } from "@/lib/page-content";
import { GlassCard } from "@/components/glass/GlassCard";
import { SimpleMarkdown } from "@/components/public/SimpleMarkdown";

export const revalidate = 300;
export const metadata = { title: "About" };

export default async function AboutPage() {
  const page = await getPageContent("about");
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-teal">
          Studio
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-graphite sm:text-4xl">
          {page.title}
        </h1>
        {page.subtitle && (
          <p className="mt-2 text-base text-graphite-500">{page.subtitle}</p>
        )}
      </div>
      <GlassCard strength="strong" className="p-6 sm:p-8">
        <SimpleMarkdown content={page.body} />
      </GlassCard>
    </div>
  );
}
