import type { Metadata } from "next";
import { SessionProvider } from "next-auth/react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Sourabh Labs — Focused software, built to last.",
    template: "%s · Sourabh Labs",
  },
  description:
    "Independent software studio crafting offline-first Android apps and Windows desktop utilities with transparent releases and verified downloads.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://sourabhlabs.dev"
  ),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans text-graphite antialiased">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
