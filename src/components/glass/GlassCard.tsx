import type { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  strength?: "default" | "strong" | "tinted";
  hover?: boolean;
}

export function GlassCard({
  children,
  className = "",
  strength = "default",
  hover = false,
}: GlassCardProps) {
  const surface =
    strength === "strong"
      ? "matte-panel-strong"
      : strength === "tinted"
      ? "matte-panel-tinted"
      : "matte-panel";

  const hoverCls = hover
    ? "transition-all duration-300 hover:-translate-y-0.5 hover:shadow-glass-hover"
    : "";

  return <div className={`${surface} rounded-glass-lg ${hoverCls} ${className}`}>{children}</div>;
}
