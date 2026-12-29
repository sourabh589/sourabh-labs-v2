"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  AppWindow,
  Download,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Map,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/apps", label: "Apps & Files", icon: AppWindow },
  { href: "/admin/updates", label: "App Updates", icon: Download },
  { href: "/admin/roadmap", label: "Roadmap", icon: Map },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/pages", label: "Pages", icon: FileText },
  { href: "/admin/settings", label: "Settings & Auth", icon: Settings },
];

export function AdminNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleLogout() {
    setSigningOut(true);
    await signOut({ callbackUrl: "/admin/login" });
  }

  return (
    <>
      <header className="matte-panel-strong sticky top-0 z-40 border-b border-graphite/10 px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <BrandMark href="/admin" />
          <button
            type="button"
            onClick={() => setOpen((p) => !p)}
            aria-expanded={open}
            aria-label="Toggle admin menu"
            className="inline-flex items-center gap-1.5 rounded-xl border border-graphite/12 bg-white/75 px-3 py-2 text-xs font-semibold text-graphite"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            Menu
          </button>
        </div>

        {open && (
          <nav className="mt-3 space-y-1 border-t border-graphite/10 pt-3" aria-label="Admin mobile navigation">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    active ? "bg-teal text-white" : "text-graphite-600 hover:bg-graphite/5"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
            <div className="mt-2 flex flex-col gap-1 border-t border-graphite/10 pt-2">
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-semibold text-teal hover:bg-teal/5"
              >
                View Live Site
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-semibold text-clay hover:bg-clay/10"
              >
                {signingOut ? "Signing out..." : "Log Out"}
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </nav>
        )}
      </header>

      <aside className="matte-panel-strong hidden lg:flex lg:w-64 lg:min-h-screen lg:shrink-0 flex-col justify-between border-r border-graphite/10 p-5">
        <div>
          <BrandMark href="/admin" />
          <nav className="mt-7 flex flex-col gap-1" aria-label="Admin navigation">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-teal text-white shadow-sm"
                      : "text-graphite-600 hover:bg-graphite/5 hover:text-graphite"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5 border-t border-graphite/10 pt-5">
          <Link
            href="/"
            className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-teal hover:bg-teal/5"
          >
            View Live Site
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            disabled={signingOut}
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-clay/25 bg-clay/10 px-3.5 py-2.5 text-xs font-semibold text-clay-700 transition hover:bg-clay/15 disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" />
            {signingOut ? "Signing out..." : "Log Out"}
          </button>
        </div>
      </aside>
    </>
  );
}
