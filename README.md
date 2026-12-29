# Sourabh Labs v2

Redesigned portfolio, release hub, and account platform for **Sourabh Samaddar** — featuring a **Nordic Frost & Mineral Slate** matte glass UI, full public user authentication, forgot/reset password flows, profile deletion, and hardened admin auth with 2FA recovery.

## What's New in v2

- **Brand-new Matte Glass Design**: Alabaster canvas, mineral teal & clay accents, subtle SVG grain texture, Space Grotesk / DM Sans / JetBrains Mono typography, and bespoke frosted-glass app icons.
- **Public User Auth System**:
  - Sign up (`/signup`), Sign in (`/login`), Sign out
  - Forgot Password (`/forgot-password`) & Reset Password (`/reset-password`) with single-use, 15-minute expiring **SHA-256 hashed** tokens
  - User Profile (`/account`): edit name, change password, optional TOTP 2FA with hashed recovery codes, and permanent **Delete Profile** (requires password + typing `DELETE`, cascading deletion of tokens, recovery codes, and votes)
- **Fixed & Hardened Admin Auth & 2FA**:
  - **All passwords** (public users, admins, and Muse Connect) are stored strictly as **Argon2id** hashes
  - **2FA clock-drift fix**: `otplib` configured with `window: 2` (±60s tolerance) + strips spaces/hyphens
  - **Server-side pending 2FA secret**: never trusts a client-supplied secret during setup
  - **Hashed one-time recovery codes** (8 codes `XXXX-XXXX` stored as HMAC-SHA256)
  - **Clear error codes**: distinguishes wrong password, `2FA_REQUIRED`, `INVALID_2FA`, `TOO_MANY_ATTEMPTS`, `TWO_FACTOR_CONFIG_ERROR`, and `SERVICE_ERROR`
  - **Admin Forgot Password** (`/admin/forgot-password` → `/admin/reset-password`) with optional 2FA reset after verification
  - **Change Admin Email & Password** right inside `/admin/settings`
  - **Emergency CLI Recovery**: `npm run admin:reset` resets admin email/password, unlocks account, invalidates old sessions, and optionally clears 2FA
- **Bug & Security Fixes**:
  - Unified Prisma schema (no migration drift!)
  - Rate limiter falls back to in-memory sliding window instead of failing open
  - Strict `http://` / `https://` URL validation across all Zod schemas
  - Escaped JSON-LD on app detail pages
  - Exact `github.com` hostname check and proper 404 handling in GitHub helper
  - Hardened `/api/muse/auth` using unified `users` table, Argon2id, rate limiting, and signed HS256 JWT tokens
  - App Router `error.tsx`, `global-error.tsx`, and custom `not-found.tsx`

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, and `ENCRYPTION_KEY`.
3. Push the schema (or create your first migration) and seed the database:
   ```bash
   npm run db:push
   npm run db:seed
   ```
   *(To force-reset the seeded admin password, lockout, and 2FA: `SEED_RESET_ADMIN=true npm run db:seed`)*
4. Start the development server:
   ```bash
   npm run dev
   ```

## Emergency Admin Recovery CLI

If you are ever locked out of both email and your authenticator app, run:

```bash
npm run admin:reset -- --email "you@example.com" --password "NewStrongPassword123!" --reset-2fa
```

This hashes the new password with **Argon2id**, unlocks the account, invalidates older sessions, clears reset tokens, and resets 2FA & recovery codes.

## Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
```
