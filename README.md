# Marketplace

Next.js App Router marketplace. The current implementation milestone is User Authentication Management (spec 001).

## Requirements
- Node.js 20+
- PostgreSQL 14+
- SMTP credentials for verification and recovery emails

## Setup
1. Run `npm install`.
2. Copy `.env.example` to `.env` and configure PostgreSQL, a random `AUTH_SECRET` (32+ characters), `APP_URL`, and SMTP.
3. Run `npm run db:generate`.
4. Run `npm run db:migrate` and name the initial migration.
5. Run `npm run dev`.

## Authentication
Registration, email verification/resend, login/logout, database-backed opaque sessions, password reset, profile editing, email change verification, password changes, and account deactivation/reactivation.

Passwords use bcrypt. Session and action tokens are stored as SHA-256 hashes. Cookies are HTTP-only, SameSite=Lax and Secure in production. Verification and reset links expire and are single-use. Login and recovery endpoints have database-backed rate limits.

## API
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/auth/resend-verification`
- `POST /api/auth/verify-email`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `POST /api/auth/change-password`
- `POST /api/auth/update-profile`
- `POST /api/auth/verify-email-change`
- `POST /api/auth/deactivate`
- `POST /api/auth/reactivate`

## Production checklist
Use HTTPS, configure SMTP and trusted proxy IP handling, run migrations through deployment, add automated integration/security tests, and monitor rate-limit storage. Review CSRF protections if cookie-authenticated mutations are ever enabled cross-origin.
