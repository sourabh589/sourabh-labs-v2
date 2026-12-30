import Link from "next/link";

interface BrandMarkProps {
  href?: string;
  compact?: boolean;
}

export function BrandMark({ href = "/", compact = false }: BrandMarkProps) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2.5 select-none focus:outline-none"
    >
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-[1.04]"
        style={{
          background: "linear-gradient(145deg, #0E5A5A 0%, #162426 100%)",
          boxShadow:
            "0 4px 14px rgba(14, 90, 90, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.28)",
          border: "1px solid rgba(255, 255, 255, 0.18)",
        }}
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M9 20.5L16 8L23 20.5L16 25L9 20.5Z" fill="#2A8A8A" />
          <path d="M16 8L23 20.5L16 16.5V8Z" fill="#A3D0D0" />
          <circle cx="16" cy="20.8" r="2.2" fill="#EBBAA5" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[15px] font-bold tracking-[-0.02em] text-graphite">
            Sourabh Labs
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-graphite-400">
            Software Studio
          </span>
        </span>
      )}
    </Link>
  );
}
