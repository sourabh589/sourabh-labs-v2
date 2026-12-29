import Link from "next/link";
import { BrandMark } from "@/components/brand/BrandMark";

export function Footer() {
  return (
    <footer className="mt-20 px-4 pb-10 sm:px-6">
      <div className="matte-panel mx-auto max-w-6xl rounded-glass-lg px-6 py-8 sm:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs space-y-3">
            <BrandMark href="/" />
            <p className="text-sm leading-relaxed text-graphite-500">
              Independent Android and Windows software crafted with privacy, speed, and transparent releases.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 text-sm">
            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-graphite-400">
                Studio
              </p>
              <ul className="space-y-2 text-graphite-600">
                <li><Link href="/apps" className="hover:text-teal transition-colors">Apps</Link></li>
                <li><Link href="/roadmap" className="hover:text-teal transition-colors">Roadmap</Link></li>
                <li><Link href="/about" className="hover:text-teal transition-colors">About</Link></li>
                <li><Link href="/contact" className="hover:text-teal transition-colors">Contact</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-graphite-400">
                Account
              </p>
              <ul className="space-y-2 text-graphite-600">
                <li><Link href="/login" className="hover:text-teal transition-colors">Sign in</Link></li>
                <li><Link href="/signup" className="hover:text-teal transition-colors">Create account</Link></li>
                <li><Link href="/forgot-password" className="hover:text-teal transition-colors">Forgot password</Link></li>
                <li><Link href="/account" className="hover:text-teal transition-colors">Profile</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-graphite-400">
                Legal
              </p>
              <ul className="space-y-2 text-graphite-600">
                <li><Link href="/privacy" className="hover:text-teal transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-teal transition-colors">Terms</Link></li>
                <li><Link href="/admin/login" className="hover:text-teal transition-colors">Admin Console</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-graphite/10 pt-5 text-xs text-graphite-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Sourabh Labs · Sourabh Samaddar</p>
          <p className="font-mono text-[11px]">Passwords secured with Argon2id hashing</p>
        </div>
      </div>
    </footer>
  );
}
