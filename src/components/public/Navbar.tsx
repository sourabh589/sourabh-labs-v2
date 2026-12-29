"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Menu, UserCircle2, X } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { GlassButton } from "@/components/glass/GlassButton";

const LINKS = [
  { href: "/apps", label: "Apps" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);

  const isSignedIn =
    status === "authenticated" &&
    Boolean(session?.user) &&
    !(session as { expired?: boolean } | null)?.expired;
  const isAdmin =
    isSignedIn && (session?.user as { role?: string } | undefined)?.role === "ADMIN";

  return (
    <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6">
      <div className="matte-panel-strong mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl px-4 py-2.5 sm:px-5">
        <BrandMark href="/" />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {LINKS.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-teal/10 text-teal-800"
                    : "text-graphite-500 hover:bg-graphite/5 hover:text-graphite"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isSignedIn ? (
            <>
              {isAdmin && (
                <GlassButton href="/admin" variant="ghost" size="sm">
                  Admin
                </GlassButton>
              )}
              <GlassButton href="/account" variant="secondary" size="sm">
                <UserCircle2 className="h-4 w-4 text-teal" />
                {session?.user?.name?.split(" ")[0] || "Account"}
              </GlassButton>
            </>
          ) : (
            <>
              <GlassButton href="/login" variant="ghost" size="sm">
                Sign in
              </GlassButton>
              <GlassButton href="/signup" variant="primary" size="sm">
                Create account
              </GlassButton>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-graphite/10 bg-white/70 text-graphite md:hidden"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="matte-panel-strong mx-auto mt-2 max-w-6xl rounded-2xl p-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {LINKS.map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    active ? "bg-teal/10 text-teal-800" : "text-graphite-600 hover:bg-graphite/5"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-2 flex flex-col gap-2 border-t border-graphite/10 pt-3">
              {isSignedIn ? (
                <>
                  {isAdmin && (
                    <GlassButton
                      href="/admin"
                      variant="secondary"
                      size="sm"
                      onClick={() => setOpen(false)}
                    >
                      Admin Console
                    </GlassButton>
                  )}
                  <GlassButton
                    href="/account"
                    variant="primary"
                    size="sm"
                    onClick={() => setOpen(false)}
                  >
                    My Profile
                  </GlassButton>
                </>
              ) : (
                <>
                  <GlassButton
                    href="/login"
                    variant="secondary"
                    size="sm"
                    onClick={() => setOpen(false)}
                  >
                    Sign in
                  </GlassButton>
                  <GlassButton
                    href="/signup"
                    variant="primary"
                    size="sm"
                    onClick={() => setOpen(false)}
                  >
                    Create account
                  </GlassButton>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
