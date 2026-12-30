import { prisma } from "@/lib/prisma";

export type EditablePageSlug = "about" | "terms" | "privacy";

export interface PageContentData {
  slug: EditablePageSlug;
  title: string;
  subtitle: string;
  body: string;
  updatedAt?: string;
  isCustomized?: boolean;
}

export const DEFAULT_PAGES: Record<EditablePageSlug, PageContentData> = {
  about: {
    slug: "about",
    title: "About Sourabh Labs",
    subtitle: "Independent software for Android and Windows",
    body: `I'm **Sourabh Samaddar**, an independent developer building fast, respectful, offline-capable software for Android and Windows. Sourabh Labs is where I publish my apps, share my progress openly, and learn in public.

Every app here follows the same principles: open source code, transparent changelogs, verifiable SHA-256 checksums for downloads, and no unnecessary background tracking. If something collects data, I tell you exactly what and why.

## What I build
- **MUSE Music:** an offline-first Android music player built with Kotlin and Jetpack Compose, with synced lyrics, live Indian radio, and customizable themes.
- **Sourabh PC Remote:** an Android app that controls your Windows PC over local Wi-Fi, with screen mirroring, media controls, and file transfer.
- **PC Remote Desktop Suite:** a native Windows 11 companion app, currently in development.
- **Muse Connect:** companion authentication and app-update services connecting desktop and mobile releases seamlessly.

## Security & user accounts
Creating an account on Sourabh Labs is completely optional — you can browse apps and download releases without signing in. When you do create an account:
- Passwords are stored strictly as **Argon2id** hashes (never plaintext).
- Password reset links use single-use, 15-minute expiring tokens stored only as **SHA-256** hashes.
- Optional **TOTP two-factor authentication (2FA)** encrypts secrets with **AES-256-GCM** and provides one-time hashed recovery codes.
- You stay in full control and can permanently **delete your profile** anytime from your account settings.

## Tech stack
- Kotlin and Jetpack Compose, Android Media3 and Room
- TypeScript, Next.js (App Router), React, and Tailwind CSS
- PostgreSQL (Neon) and Prisma ORM, Auth.js with Argon2id and TOTP 2FA
- Cloudflare R2, GitHub Actions, Resend, and Upstash Redis

## Philosophy
Good personal software should feel calm, instantaneous, and yours. I prioritize privacy, tactile matte-glass interfaces, and zero unnecessary tracking. The roadmap is public, and you can upvote the features you want next.

## Get in touch
Found a bug, have a feature request, or want to collaborate? Use the Contact page and I'll reply by email. Source code for each app is available on GitHub.`,
  },
  terms: {
    slug: "terms",
    title: "Terms and Conditions",
    subtitle: "Last updated: December 30, 2026",
    body: `## 1. Acceptance of terms
By visiting this website, creating an account, or downloading any software from Sourabh Labs ("we", "us", "the site"), you agree to these Terms. If you do not agree, please do not use the site or the software.

## 2. About the software
Sourabh Labs publishes Android and Windows applications, many of them open source, along with companion update and authentication services (including Muse Connect). Each app is provided free of charge unless clearly stated otherwise on its page. Features, availability, and release dates shown on the Apps and Roadmap pages are plans, not promises, and may change at any time.

## 3. User accounts & security
- **Optional accounts:** You do not need an account to browse the site or download public app releases. Accounts are available for roadmap voting, profile management, and Muse Connect sign-in.
- **Credential responsibility:** You are responsible for providing an accurate email address, keeping your password and any 2FA recovery codes confidential, and notifying us if you suspect unauthorized access.
- **Password storage & recovery:** Passwords are stored strictly as Argon2id hashes. Password reset links are single-use and expire after 15 minutes.
- **Deleting your profile:** You can permanently delete your account at any time from your Profile page (/account) by confirming your password and typing **DELETE**. Deletion permanently removes your account, hashed credentials, reset tokens, 2FA recovery codes, and linked roadmap votes.
- **Abuse & suspension:** We may suspend or remove accounts that violate these Terms, spam forms, or attempt unauthorized access.

## 4. License
Source code published on GitHub is governed by the license in each repository. Compiled apps and installers downloaded from this site are licensed to you for personal use. Unless a repository license says otherwise, you may not resell the apps or present them as your own work.

## 5. No warranty
The site, account services, and all software are provided "as is" and "as available", without warranties of any kind, express or implied, including fitness for a particular purpose, reliability, or uninterrupted availability. Apps that control your PC or access files should be used only on devices and networks you own or are authorized to use.

## 6. Limitation of liability
To the fullest extent permitted by law, Sourabh Labs and its owner are not liable for any indirect, incidental, or consequential damages, including data loss, device problems, or lost profits, arising from your use of the site, accounts, or software.

## 7. Downloads and checksums
Download files only from official links on this site or the official GitHub repositories. Compare the published SHA-256 checksum before installing. We are not responsible for copies obtained from other sources.

## 8. Acceptable use
You agree not to attack, overload, brute-force logins, or probe the site for vulnerabilities without permission, send spam through the contact form, upload malicious content, or use the software for unlawful purposes.

## 9. Contact form and feedback
Messages you send through the Contact page are used only to respond to you, as described in the Privacy Policy. Feature suggestions and feedback you send may be used to improve the apps without obligation or compensation to you.

## 10. Third-party services
The site and apps may link to or rely on third-party services such as GitHub, Cloudflare, Vercel, Neon, Resend, Upstash, and Google. Those services have their own terms and privacy policies, and we are not responsible for them.

## 11. Intellectual property
The Sourabh Labs name, logo, and site design belong to Sourabh Samaddar. Open source code remains under its stated license.

## 12. Changes to these terms
We may update these Terms from time to time. The date at the top shows the latest version, and continued use of the site means you accept the updated Terms.

## 13. Governing law
These Terms are governed by the laws of India. Any dispute will be subject to the courts of Nabarangpur (Odisha).

## 14. Contact
Questions about these Terms? Use the Contact page or email ssamaddar93889@gmail.com.`,
  },
  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    subtitle: "Last updated: December 30, 2026",
    body: `## 1. Overview
Sourabh Labs ("we", "us", "the site"), operated by Sourabh Samaddar, is built with privacy first. We do not sell your personal information, we do not run third-party advertising trackers, and you do not need an account to browse or download apps.

## 2. Information we collect
- **Optional user accounts (and Muse Connect):** If you choose to create an account, we store your display name, normalized email address, password stored strictly as an **Argon2id** hash, account creation/password-change timestamps, and any roadmap votes linked to your account.
- **Security & 2FA data:** If you enable optional TOTP two-factor authentication, your TOTP secret is encrypted at rest with **AES-256-GCM**, and one-time recovery codes are stored only as **HMAC-SHA256** hashes. Password reset links are stored only as single-use **SHA-256** hashes and expire after 15 minutes.
- **Download statistics:** When you download an app release, we record only the app identifier, version, timestamp, and an optional 2-letter country code provided by hosting headers. We do not store IP addresses or device fingerprints for download counts.
- **Contact form submissions:** If you send a message via the Contact page, we collect the name, email address, subject, and message you submit so we can read and reply to your inquiry.
- **Roadmap upvotes:** Signed-in upvotes link to your account so deleting your profile removes them cleanly. Anonymous upvotes store only a keyed hash for duplicate prevention alongside aggregate counts.

## 3. Cookies & session tokens
Public visitors who do not sign in are not tracked with analytics or advertising cookies. Strictly necessary authentication cookies (**HttpOnly**, **SameSite=Lax**, and **Secure** over HTTPS) are used for signed-in user accounts and the protected Admin Console. Muse Connect mobile/desktop clients receive a signed HS256 JWT token for authentication.

## 4. Where data is stored & third-party infrastructure
- **Database storage:** Account records, hashed credentials, reset tokens, roadmap votes, contact messages, and aggregate download records are stored in a managed **Neon PostgreSQL** database (AWS ap-southeast-1, Singapore) over encrypted TLS connections.
- **Email delivery:** **Resend** is used strictly for transactional emails — password reset links, password-changed security alerts, contact notifications, and admin replies.
- **Rate limiting & abuse protection:** **Upstash Redis** (or an in-memory fallback) temporarily tracks request counts to protect login, signup, password reset, voting, and contact endpoints from brute-force and spam attacks.
- **Hosting, security & downloads:** The site is hosted on **Vercel** and may use **Cloudflare** / Turnstile for spam protection. Release binaries are served via **Cloudflare R2** signed links, and source repositories are hosted on **GitHub**.

## 5. How we use your data
Account information is used solely to authenticate you, protect your account (including 2FA and password recovery), and associate your roadmap votes. Contact messages are used solely to respond to your inquiry. Aggregate download and upvote counts help prioritize future updates.

## 6. Data retention & self-service deletion
- **Delete your account anytime:** Signed-in users can permanently delete their profile directly from the Profile page (/account). Deleting your profile permanently erases your account record, hashed password, reset tokens, 2FA recovery codes, and linked roadmap votes.
- **Contact messages:** Kept only as long as needed to handle your inquiry or support history. You can request deletion of any message you sent by emailing us.

## 7. Offline & desktop/mobile apps
Apps published on Sourabh Labs (such as MUSE Music and Sourabh PC Remote) are designed to work offline or over your local Wi-Fi network without unnecessary background telemetry. Any app-specific permissions are listed transparently on each app's page.

## 8. Changes to this policy
We may update this Privacy Policy as the site or apps evolve. The "Last updated" date at the top reflects the latest revision.

## 9. Contact
Questions or deletion requests? Reach out via the Contact page or email ssamaddar93889@gmail.com.`,
  },
};

export async function getPageContent(slug: EditablePageSlug): Promise<PageContentData> {
  const fallback = DEFAULT_PAGES[slug];
  try {
    const row = await prisma.pageContent.findUnique({ where: { slug } });
    if (!row) return { ...fallback, isCustomized: false };
    return {
      slug,
      title: row.title,
      subtitle: row.subtitle ?? "",
      body: row.body,
      updatedAt: row.updatedAt.toISOString(),
      isCustomized: true,
    };
  } catch {
    return { ...fallback, isCustomized: false };
  }
}

export async function getAllEditablePages(): Promise<PageContentData[]> {
  const slugs: EditablePageSlug[] = ["about", "terms", "privacy"];
  return Promise.all(slugs.map((s) => getPageContent(s)));
}
