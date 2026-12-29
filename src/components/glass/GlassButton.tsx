import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-teal text-white shadow-btn-primary hover:bg-teal-700 active:bg-teal-800 border border-teal-700/20",
  secondary:
    "bg-white/75 text-graphite border border-graphite/12 hover:bg-white/95 hover:border-graphite/20 shadow-sm",
  ghost: "bg-transparent text-graphite-600 hover:bg-graphite/5 hover:text-graphite border border-transparent",
  danger:
    "bg-clay text-white hover:bg-clay-600 active:bg-clay-700 border border-clay-700/20 shadow-sm",
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: "px-3.5 py-1.5 text-xs gap-1.5 rounded-xl",
  md: "px-4 py-2.5 text-sm gap-2 rounded-2xl",
  lg: "px-6 py-3 text-sm gap-2 rounded-2xl",
};

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  href?: string;
  external?: boolean;
}

export function GlassButton({
  variant = "primary",
  size = "md",
  className = "",
  children,
  href,
  external,
  type = "button",
  ...rest
}: GlassButtonProps) {
  const cls = `inline-flex items-center justify-center font-semibold tracking-[-0.01em] transition-all duration-200 disabled:opacity-55 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-teal/35 focus:ring-offset-1 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;

  if (href) {
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={cls}
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={cls} {...rest}>
      {children}
    </button>
  );
}
