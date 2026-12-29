import crypto from "node:crypto";

function getEncryptionKey(): Buffer {
  const secret = process.env.ENCRYPTION_KEY;
  if (!secret || secret.length < 32) {
    throw new Error("ENCRYPTION_KEY must be set and at least 32 characters.");
  }
  return crypto.createHash("sha256").update(secret).digest();
}

function getHmacSecret(envKey: "AUTH_SECRET" | "VOTE_HASH_SALT"): string {
  const value = process.env[envKey] || process.env.AUTH_SECRET;
  if (value && value.length >= 16) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error(`${envKey} (or AUTH_SECRET) must be configured in production.`);
  }
  return "dev-only-local-fallback-secret-change-in-prod";
}

export function encryptSecret(plain: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptSecret(payload: string): string {
  const parts = payload.split(":");
  if (parts.length !== 3) {
    throw new Error("Malformed encrypted secret payload.");
  }
  const [ivHex, tagHex, dataHex] = parts;
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(ivHex, "hex")
  );
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  return Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]).toString("utf8");
}

/**
 * Generates a high-entropy single-use token and its SHA-256 database hash.
 * Never store the raw token in the database.
 */
export function generateResetToken(): { raw: string; hash: string } {
  const raw = crypto.randomBytes(32).toString("base64url");
  return { raw, hash: hashToken(raw) };
}

export function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Generates human-friendly one-time recovery codes (XXXX-XXXX).
 */
export function generateRecoveryCodes(count = 8): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    let raw = "";
    const bytes = crypto.randomBytes(8);
    for (let j = 0; j < 8; j++) {
      raw += CODE_ALPHABET[bytes[j] % CODE_ALPHABET.length];
    }
    codes.push(`${raw.slice(0, 4)}-${raw.slice(4)}`);
  }
  return codes;
}

export function normalizeCodeInput(input: string): string {
  return input.replace(/[\s-]/g, "").trim().toUpperCase();
}

export function hashRecoveryCode(code: string): string {
  const normalized = normalizeCodeInput(code);
  return crypto
    .createHmac("sha256", getHmacSecret("AUTH_SECRET"))
    .update(`recovery:${normalized}`)
    .digest("hex");
}

export function createVoterHash(ip: string, userAgent: string): string {
  return crypto
    .createHmac("sha256", getHmacSecret("VOTE_HASH_SALT"))
    .update(`${ip}|${userAgent}`)
    .digest("hex");
}

/**
 * Signs a compact HS256 JWT for Muse Connect client authentication.
 */
export function signMuseToken(payload: { id: string; email: string; name: string }): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const body = Buffer.from(
    JSON.stringify({
      sub: payload.id,
      email: payload.email,
      name: payload.name,
      iss: "sourabh-labs",
      iat: now,
      exp: now + 60 * 60 * 24 * 30, // 30 days
    })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getHmacSecret("AUTH_SECRET"))
    .update(`${header}.${body}`)
    .digest("base64url");
  return `${header}.${body}.${sig}`;
}

export function verifyMuseToken(
  token: string
): { sub: string; email: string; name: string } | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getHmacSecret("AUTH_SECRET"))
    .update(`${header}.${body}`)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as {
      sub?: string;
      email?: string;
      name?: string;
      exp?: number;
      iss?: string;
    };
    if (parsed.iss !== "sourabh-labs" || !parsed.sub || !parsed.email || !parsed.exp) return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return { sub: parsed.sub, email: parsed.email, name: parsed.name || "" };
  } catch {
    return null;
  }
}
