import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  appSchema,
  completeUploadSchema,
  roadmapSchema,
  settingsSchema,
  signupSchema,
} from "@/lib/validations/schemas";
import { validateImageUpload, validateReleaseUpload } from "@/lib/upload-rules";
import { DEFAULT_PAGES } from "@/lib/page-content";

function readFile(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), "utf8");
}

describe("Database Migration & Schema Parity", () => {
  it("contains all 14 tables and auth/recovery columns in initial migration", () => {
    const sql = readFile("prisma/migrations/20261230141600_init/migration.sql");
    const requiredTables = [
      "users",
      "password_reset_tokens",
      "two_factor_recovery_codes",
      "apps",
      "app_versions",
      "files",
      "screenshots",
      "roadmap_items",
      "roadmap_votes",
      "messages",
      "download_events",
      "settings",
      "page_contents",
      "app_releases",
    ];
    for (const table of requiredTables) {
      expect(sql).toContain(`CREATE TABLE "${table}"`);
    }
    expect(sql).toContain('"failedLoginCount"');
    expect(sql).toContain('"lockedUntil"');
    expect(sql).toContain('"twoFactorPendingSecret"');
    expect(sql).toContain('"passwordChangedAt"');
  });
});

describe("Auth Hardening & Route Protection", () => {
  it("configures otplib clock-drift tolerance, trustHost, and distinct error codes in auth.ts", () => {
    const auth = readFile("src/lib/auth.ts");
    expect(auth).toContain("window: 2");
    expect(auth).toContain("trustHost: true");
    expect(auth).toContain("2FA_REQUIRED");
    expect(auth).toContain("INVALID_2FA");
    expect(auth).toContain("TOO_MANY_ATTEMPTS");
    expect(auth).toContain("TWO_FACTOR_CONFIG_ERROR");
    expect(auth).toContain("SERVICE_ERROR");
  });

  it("protects admin and account API routes with auth guards", () => {
    const adminRoutes = [
      "src/app/api/admin/email/route.ts",
      "src/app/api/admin/pages/route.ts",
      "src/app/api/admin/updates/route.ts",
      "src/app/api/github/sync/route.ts",
      "src/app/api/uploads/presign/route.ts",
      "src/app/api/uploads/complete/route.ts",
      "src/app/api/settings/route.ts",
    ];
    for (const route of adminRoutes) {
      expect(readFile(route)).toContain("requireAdmin");
    }

    const accountRoutes = [
      "src/app/api/account/profile/route.ts",
      "src/app/api/account/password/route.ts",
      "src/app/api/account/2fa/route.ts",
    ];
    for (const route of accountRoutes) {
      expect(readFile(route)).toContain("requireUser");
    }
  });

  it("escapes HTML angle brackets in app detail JSON-LD", () => {
    const page = readFile("src/app/(public)/apps/[slug]/page.tsx");
    expect(page).toContain('.replace(/</g, "\\\\u003c")');
  });

  it("keeps admin links hidden from public Navbar and Footer and sets X-Robots-Tag", () => {
    expect(readFile("src/components/public/Navbar.tsx")).not.toContain("/admin");
    expect(readFile("src/components/public/Footer.tsx")).not.toContain("/admin");
    expect(readFile("src/middleware.ts")).toContain("X-Robots-Tag");
  });
});

describe("Schemas, Uploads, and Policy Content", () => {
  it("validates appSchema and blocks invalid slugs or javascript: URLs", () => {
    const base = {
      name: "Test App",
      slug: "test-app",
      shortDescription: "A helpful desktop and mobile utility.",
      fullDescription: "A longer full description explaining everything cleanly.",
      platform: "ANDROID",
      status: "PUBLISHED",
    };
    expect(appSchema.safeParse(base).success).toBe(true);
    expect(appSchema.safeParse({ ...base, slug: "Bad Slug!" }).success).toBe(false);
    expect(
      appSchema.safeParse({ ...base, githubRepoUrl: "javascript:alert(1)" }).success
    ).toBe(false);
  });

  it("blocks path traversal in upload storageKey", () => {
    const valid = {
      appId: "clz1234567890123456789012",
      versionName: "1.0.0",
      releaseNotes: "Initial public release",
      fileName: "app.apk",
      fileType: "APK",
      mimeType: "application/vnd.android.package-archive",
      sizeBytes: 1024,
      sha256: "a".repeat(64),
      storageKey: "private/test-app/1.0.0/app.apk",
    };
    expect(completeUploadSchema.safeParse(valid).success).toBe(true);
    expect(
      completeUploadSchema.safeParse({
        ...valid,
        storageKey: "private/../public/evil.apk",
      }).success
    ).toBe(false);
    expect(
      completeUploadSchema.safeParse({
        ...valid,
        storageKey: "public/test-app/1.0.0/app.apk",
      }).success
    ).toBe(false);
  });

  it("validates roadmap, settings, and signup schemas", () => {
    expect(
      roadmapSchema.safeParse({
        title: "Offline mode",
        description: "Support complete offline playback caching.",
        platform: "ANDROID",
        status: "PLANNED",
      }).success
    ).toBe(true);

    expect(
      settingsSchema.safeParse({
        siteName: "Sourabh Labs",
        ownerName: "Sourabh",
        tagline: "Built with care",
        bio: "Independent developer shipping privacy-first apps.",
        contactEmail: "admin@sourabhlabs.dev",
        githubOrgUrl: "https://github.com/sourabh589",
        socialLinks: { github: "javascript:alert(1)" },
        seoTitle: "Sourabh Labs",
        seoDescription: "Portfolio of Android and Windows apps.",
      }).success
    ).toBe(false);

    expect(
      signupSchema.safeParse({
        name: "Test User",
        email: "  USER@Example.com ",
        password: "Password1",
      }).success
    ).toBe(true);
  });

  it("enforces release binary and image upload rules", () => {
    expect(
      validateReleaseUpload({
        fileName: "muse.apk",
        mimeType: "application/vnd.android.package-archive",
        sizeBytes: 10 * 1024 * 1024,
      }).ok
    ).toBe(true);
    expect(
      validateReleaseUpload({
        fileName: "script.bat",
        mimeType: "application/octet-stream",
        sizeBytes: 1024,
      }).ok
    ).toBe(false);
    expect(
      validateImageUpload({
        fileName: "shot.webp",
        mimeType: "image/webp",
        sizeBytes: 500 * 1024,
      }).ok
    ).toBe(true);
    expect(
      validateImageUpload({
        fileName: "huge.png",
        mimeType: "image/png",
        sizeBytes: 5 * 1024 * 1024,
      }).ok
    ).toBe(false);
  });

  it("keeps About, Terms, and Privacy content updated for v2 accounts and security", () => {
    expect(DEFAULT_PAGES.about.body).toContain("Argon2id");
    expect(DEFAULT_PAGES.terms.body).toContain("DELETE");
    expect(DEFAULT_PAGES.terms.subtitle).toContain("December 30, 2026");
    expect(DEFAULT_PAGES.privacy.body).toContain("Neon PostgreSQL");
    expect(DEFAULT_PAGES.privacy.body).toContain("/account");
    expect(DEFAULT_PAGES.privacy.body).not.toContain("do not require user accounts to browse or download");
  });
});
