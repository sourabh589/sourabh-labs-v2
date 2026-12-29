import { describe, it, expect, beforeAll } from "vitest";
import { hashPassword, verifyPassword, normalizeEmail } from "@/lib/passwords";
import { evaluatePasswordStrength } from "@/lib/passwords-client";
import {
  encryptSecret,
  decryptSecret,
  generateResetToken,
  hashToken,
  generateRecoveryCodes,
  hashRecoveryCode,
  normalizeCodeInput,
  signMuseToken,
  verifyMuseToken,
} from "@/lib/crypto";
import { parseGitHubRepo } from "@/lib/github";
import {
  deleteProfileSchema,
  passwordSchema,
  releaseSchema,
  safeHttpUrl,
} from "@/lib/validations/schemas";
import { enforceRateLimit } from "@/lib/rate-limit";

beforeAll(() => {
  process.env.ENCRYPTION_KEY = "0123456789abcdef0123456789abcdef0123456789abcdef";
  process.env.AUTH_SECRET = "fedcba9876543210fedcba9876543210fedcba9876543210";
});

describe("Password Hashing (Argon2id)", () => {
  it("hashes passwords with Argon2id and never stores plaintext", async () => {
    const plain = "StrongPass123!";
    const hash = await hashPassword(plain);
    expect(hash).not.toContain(plain);
    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(await verifyPassword(hash, plain)).toBe(true);
    expect(await verifyPassword(hash, "WrongPass123!")).toBe(false);
  });

  it("normalizes email with trim and lowercase", () => {
    expect(normalizeEmail("  Sourabh@Example.COM ")).toBe("sourabh@example.com");
  });

  it("evaluates password strength accurately", () => {
    expect(evaluatePasswordStrength("abc").label).toBe("Weak");
    expect(evaluatePasswordStrength("StrongPass123!").label).toBe("Strong");
  });
});

describe("Tokens, Recovery Codes, and 2FA Encryption", () => {
  it("generates single-use reset tokens stored as SHA-256 hashes", () => {
    const { raw, hash } = generateResetToken();
    expect(raw).not.toBe(hash);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(hashToken(raw)).toBe(hash);
  });

  it("generates and hashes formatted 8-char recovery codes", () => {
    const codes = generateRecoveryCodes(8);
    expect(codes).toHaveLength(8);
    expect(codes[0]).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(normalizeCodeInput(" abcd-1234 ")).toBe("ABCD1234");
    expect(hashRecoveryCode(codes[0])).toBe(
      hashRecoveryCode(codes[0].replace("-", " ").toLowerCase())
    );
  });

  it("encrypts and decrypts TOTP secrets with AES-256-GCM", () => {
    const secret = "JBSWY3DPEHPK3PXP";
    const encrypted = encryptSecret(secret);
    expect(encrypted).not.toContain(secret);
    expect(decryptSecret(encrypted)).toBe(secret);
  });

  it("signs and verifies Muse Connect JWT tokens and rejects tampering", () => {
    const token = signMuseToken({
      id: "user_1",
      email: "user@example.com",
      name: "Test User",
    });
    const decoded = verifyMuseToken(token);
    expect(decoded?.sub).toBe("user_1");
    expect(decoded?.email).toBe("user@example.com");
    expect(verifyMuseToken(`${token}tampered`)).toBeNull();
  });
});

describe("Validation & Security Hardening", () => {
  it("blocks non-HTTP(S) URL schemes like javascript: and data:", () => {
    expect(safeHttpUrl.safeParse("javascript:alert(1)").success).toBe(false);
    expect(safeHttpUrl.safeParse("data:text/html,<script>").success).toBe(false);
    expect(safeHttpUrl.safeParse("https://github.com/sourabh589/repo").success).toBe(true);
    expect(
      releaseSchema.safeParse({
        platform: "windows",
        version: "1.2.3",
        downloadUrl: "javascript:alert(1)",
      }).success
    ).toBe(false);
  });

  it("rejects spoofed GitHub hostnames", () => {
    expect(parseGitHubRepo("https://evil-github.com/owner/repo")).toBeNull();
    expect(parseGitHubRepo("https://github.com.evil.com/owner/repo")).toBeNull();
    expect(parseGitHubRepo("https://github.com/sourabh589/MUSE-Music")).toEqual({
      owner: "sourabh589",
      repo: "MUSE-Music",
    });
  });

  it("requires explicit DELETE confirmation and password for profile deletion", () => {
    expect(
      deleteProfileSchema.safeParse({ password: "secret", confirmation: "delete" }).success
    ).toBe(false);
    expect(
      deleteProfileSchema.safeParse({ password: "secret", confirmation: "DELETE" }).success
    ).toBe(true);
  });

  it("enforces strong password rules", () => {
    expect(passwordSchema.safeParse("short1").success).toBe(false);
    expect(passwordSchema.safeParse("onlyletters").success).toBe(false);
    expect(passwordSchema.safeParse("ValidPass1").success).toBe(true);
  });

  it("enforces in-memory rate limiting when Redis is not configured", async () => {
    const id = `test-ip-${Date.now()}`;
    for (let i = 0; i < 5; i++) {
      expect((await enforceRateLimit("signup", id)).ok).toBe(true);
    }
    expect((await enforceRateLimit("signup", id)).ok).toBe(false);
  });
});
