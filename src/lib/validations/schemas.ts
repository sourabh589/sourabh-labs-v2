import { z } from "zod";
import { MAX_WINDOWS_INSTALLER_BYTES } from "@/lib/upload-rules";

export const safeHttpUrl = z
  .string()
  .trim()
  .url("Enter a valid URL")
  .refine(
    (val) => val.startsWith("https://") || val.startsWith("http://"),
    "Only http:// and https:// URLs are allowed"
  );

export const optionalSafeHttpUrl = z
  .union([safeHttpUrl, z.literal("")])
  .optional()
  .default("");

const imageUrlOrDataUri = z
  .string()
  .max(3_000_000, "Image payload is too large (max 2 MB).")
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("https://") ||
      val.startsWith("http://") ||
      val.startsWith("/") ||
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(val),
    "Must be a valid image URL or uploaded JPG/PNG/WebP image"
  );

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long")
  .refine((v) => /[a-zA-Z]/.test(v) && /\d/.test(v), {
    message: "Password must contain at least one letter and one number",
  });

export const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address")
  .max(160)
  .transform((v) => v.toLowerCase());

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: emailSchema,
  password: passwordSchema,
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, "Invalid reset token").max(256),
  newPassword: passwordSchema,
  twoFactorCode: z.string().trim().max(24).optional().default(""),
  resetTwoFactor: z.boolean().optional().default(false),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required").max(128),
  newPassword: passwordSchema,
  twoFactorCode: z.string().trim().max(24).optional().default(""),
});

export const changeAdminEmailSchema = z.object({
  newEmail: emailSchema,
  currentPassword: z.string().min(1, "Current password is required").max(128),
  twoFactorCode: z.string().trim().max(24).optional().default(""),
});

export const deleteProfileSchema = z.object({
  password: z.string().min(1, "Password is required").max(128),
  confirmation: z.literal("DELETE", {
    errorMap: () => ({ message: "Type DELETE to confirm account deletion" }),
  }),
});

export const appPermissionSchema = z.object({
  name: z.string().trim().min(2, "Permission name is required").max(120),
  reason: z.string().trim().min(3, "Reason is required").max(300),
  required: z.boolean().default(true),
});

export const appSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only"),
  shortDescription: z.string().trim().min(10).max(220),
  fullDescription: z.string().trim().min(20).max(12000),
  features: z.array(z.string().trim().min(2).max(140)).default([]),
  platform: z.enum(["ANDROID", "WINDOWS", "CROSS_PLATFORM"]),
  status: z.enum(["DRAFT", "PUBLISHED", "COMING_SOON", "ARCHIVED"]),
  tags: z.array(z.string().trim().min(1).max(32)).default([]),
  iconUrl: imageUrlOrDataUri.optional().or(z.literal("")),
  latestVersion: z.string().trim().max(40).optional().or(z.literal("")),
  latestChangelog: z.string().trim().max(10000).optional().or(z.literal("")),
  minOsVersion: z.string().trim().max(60).optional().or(z.literal("")),
  fileSizeLabel: z.string().trim().max(40).optional().or(z.literal("")),
  permissions: z.array(appPermissionSchema).max(40).default([]),
  githubRepoUrl: optionalSafeHttpUrl,
  playStoreUrl: optionalSafeHttpUrl,
  privacyPolicyUrl: optionalSafeHttpUrl,
  featured: z.boolean().default(false),
});

export const screenshotReorderSchema = z.object({
  orderedIds: z.array(z.string().cuid()).min(1).max(8),
});

export const presignSchema = z.object({
  appSlug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Invalid app slug"),
  versionName: z
    .string()
    .min(1)
    .max(32)
    .regex(/^[a-zA-Z0-9._-]+$/, "Invalid version name"),
  fileName: z.string().min(3).max(160),
  mimeType: z.string().max(120).optional().default(""),
  sizeBytes: z.number().int().positive().max(MAX_WINDOWS_INSTALLER_BYTES),
  kind: z.enum(["BINARY", "IMAGE"]),
});

export const completeUploadSchema = z.object({
  appId: z.string().cuid(),
  versionName: z
    .string()
    .min(1)
    .max(32)
    .regex(/^[a-zA-Z0-9._-]+$/, "Invalid version name"),
  versionCode: z.number().int().positive().optional(),
  releaseNotes: z.string().min(4).max(10000),
  fileName: z.string().min(3).max(160),
  fileType: z.enum(["APK", "EXE", "MSI"]),
  mimeType: z.string().min(3),
  sizeBytes: z.number().int().positive().max(MAX_WINDOWS_INSTALLER_BYTES),
  sha256: z.string().regex(/^[a-f0-9]{64}$/i, "Invalid SHA-256 checksum"),
  storageKey: z
    .string()
    .min(5)
    .refine((k) => k.startsWith("private/") && !k.includes(".."), "Invalid storage key"),
  publishNow: z.boolean().default(true),
  syncToGitHub: z.boolean().default(true),
});

export const roadmapSchema = z.object({
  appId: z.string().cuid().nullable().optional(),
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(8).max(2000),
  platform: z.enum(["ANDROID", "WINDOWS", "CROSS_PLATFORM"]),
  status: z.enum(["PLANNED", "IN_PROGRESS", "RELEASED"]),
  targetQuarter: z.string().trim().max(24).optional().or(z.literal("")),
  sortOrder: z.number().int().default(0),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: emailSchema,
  subject: z.string().trim().min(3).max(140),
  body: z.string().trim().min(10).max(4000),
  website: z.string().max(0).optional(),
  turnstileToken: z.string().optional().default(""),
});

export const messagePatchSchema = z.object({
  isRead: z.boolean(),
});

export const replySchema = z.object({
  replyText: z.string().trim().min(4).max(4000),
});

export const releaseSchema = z.object({
  platform: z.enum(["windows", "android"]),
  version: z.string().trim().regex(/^\d+\.\d+\.\d+$/, "Use format like 1.2.1"),
  notes: z.string().trim().max(500).optional().default(""),
  downloadUrl: safeHttpUrl,
});

export const settingsSchema = z.object({
  siteName: z.string().trim().min(2).max(60),
  ownerName: z.string().trim().min(2).max(80),
  tagline: z.string().trim().min(3).max(140),
  bio: z.string().trim().min(10).max(4000),
  avatarUrl: optionalSafeHttpUrl,
  contactEmail: emailSchema,
  githubOrgUrl: safeHttpUrl,
  socialLinks: z.record(z.string(), optionalSafeHttpUrl),
  seoTitle: z.string().trim().min(5).max(120),
  seoDescription: z.string().trim().min(10).max(300),
});
