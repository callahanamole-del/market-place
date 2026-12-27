import "server-only";

export const SESSION_COOKIE = "marketplace_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14;
export const VERIFICATION_TTL_HOURS = 24;
export const PASSWORD_RESET_TTL_MINUTES = 30;
export const EMAIL_CHANGE_TTL_HOURS = 24;
export const REACTIVATION_TTL_HOURS = 24;

export function authSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be configured with at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export function appUrl(): string {
  const value = process.env.APP_URL;
  if (!value) throw new Error("APP_URL must be configured.");
  return value.replace(/\/$/, "");
}
