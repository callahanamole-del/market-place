import "server-only";
import { cookies, headers } from "next/headers";
import { AuthTokenType, Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/server/db/client";
import { appUrl, EMAIL_CHANGE_TTL_HOURS, PASSWORD_RESET_TTL_MINUTES, REACTIVATION_TTL_HOURS, SESSION_COOKIE, SESSION_TTL_SECONDS, VERIFICATION_TTL_HOURS } from "./config";
import { createRawToken, hashPassword, hashToken, verifyPassword } from "./crypto";
import { sendActionEmail } from "./email";
import { enforceRateLimit } from "./rate-limit";

const emailSchema = z.string().trim().email().max(254).transform(v => v.toLowerCase());
const passwordSchema = z.string().min(10).max(128).regex(/[a-z]/, "Password must include a lowercase letter.")
  .regex(/[A-Z]/, "Password must include an uppercase letter.")
  .regex(/[0-9]/, "Password must include a number.");
const nameSchema = z.string().trim().min(2).max(100);
const tokenSchema = z.string().min(20).max(200);

function clientKey(prefix: string) {
  return headers().then(h => prefix + ":" + (h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"));
}

async function issueToken(userId: string, type: AuthTokenType, ttlMs: number, payload?: Prisma.InputJsonValue) {
  const raw = createRawToken();
  await db.authToken.create({
    data: { userId, type, tokenHash: hashToken(raw), expiresAt: new Date(Date.now() + ttlMs), payload }
  });
  return raw;
}

async function consumeToken(raw: string, type: AuthTokenType) {
  const parsed = tokenSchema.safeParse(raw);
  if (!parsed.success) throw new Error("INVALID_OR_EXPIRED_TOKEN");
  const tokenHash = hashToken(raw);
  const record = await db.authToken.findUnique({ where: { tokenHash }, include: { user: true } });
  if (!record || record.type !== type || record.usedAt || record.expiresAt <= new Date()) {
    throw new Error("INVALID_OR_EXPIRED_TOKEN");
  }
  const changed = await db.authToken.updateMany({
    where: { id: record.id, usedAt: null, expiresAt: { gt: new Date() } },
    data: { usedAt: new Date() }
  });
  if (changed.count !== 1) throw new Error("INVALID_OR_EXPIRED_TOKEN");
  return record;
}

async function createSession(userId: string) {
  const raw = createRawToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
  await db.session.create({ data: { userId, tokenHash: hashToken(raw), expiresAt } });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, raw, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", expires: expiresAt,
    ...(process.env.AUTH_COOKIE_DOMAIN ? { domain: process.env.AUTH_COOKIE_DOMAIN } : {})
  });
}

export async function getCurrentUser() {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(raw) }, include: { user: true }
  });
  if (!session || session.expiresAt <= new Date() || !session.user.isActive) return null;
  if (session.createdAt < session.user.passwordChangedAt) return null;
  return session.user;
}

async function revokeAllSessions(userId: string) {
  await db.session.deleteMany({ where: { userId } });
}

export async function register(input: unknown) {
  const schema = z.object({ name: nameSchema, email: emailSchema, password: passwordSchema });
  const data = schema.parse(input);
  await enforceRateLimit(await clientKey("register"), 5, 60 * 60 * 1000);
  const existing = await db.user.findUnique({ where: { email: data.email } });
  if (existing) throw new Error("EMAIL_ALREADY_REGISTERED");
  const user = await db.user.create({
    data: { name: data.name, email: data.email, passwordHash: await hashPassword(data.password) }
  });
  const token = await issueToken(user.id, AuthTokenType.EMAIL_VERIFICATION, VERIFICATION_TTL_HOURS * 3600000);
  try {
    await sendActionEmail(user.email, "Verify your Marketplace email",
      `${appUrl()}/verify-email?token=${token}`, "Verify your email address to finish creating your account.");
  } catch (error) {
    await db.user.delete({ where: { id: user.id } });
    throw error;
  }
  return { message: "Account created. Check your email for a verification link." };
}

export async function login(input: unknown) {
  const data = z.object({ email: emailSchema, password: z.string().min(1).max(128) }).parse(input);
  await enforceRateLimit(await clientKey("login"), 10, 15 * 60 * 1000);
  const user = await db.user.findUnique({ where: { email: data.email } });
  if (!user || !await verifyPassword(data.password, user.passwordHash) || !user.isActive) {
    throw new Error("INVALID_CREDENTIALS");
  }
  if (!user.emailVerifiedAt) throw new Error("EMAIL_NOT_VERIFIED");
  await createSession(user.id);
  return { id: user.id, name: user.name, email: user.email, emailVerified: true };
}

export async function logout() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (raw) await db.session.deleteMany({ where: { tokenHash: hashToken(raw) } });
  cookieStore.delete(SESSION_COOKIE);
}

export async function resendVerification(input: unknown) {
  const { email } = z.object({ email: emailSchema }).parse(input);
  await enforceRateLimit(await clientKey("resend-verification"), 5, 60 * 60 * 1000);
  const user = await db.user.findUnique({ where: { email } });
  if (user && user.isActive && !user.emailVerifiedAt) {
    await db.authToken.updateMany({ where: { userId: user.id, type: AuthTokenType.EMAIL_VERIFICATION, usedAt: null }, data: { usedAt: new Date() } });
    const token = await issueToken(user.id, AuthTokenType.EMAIL_VERIFICATION, VERIFICATION_TTL_HOURS * 3600000);
    await sendActionEmail(email, "Verify your Marketplace email", `${appUrl()}/verify-email?token=${token}`, "Use this link to verify your email address.");
  }
  return { message: "If the account can receive a verification email, a link has been sent." };
}

export async function verifyEmail(input: unknown) {
  const { token } = z.object({ token: tokenSchema }).parse(input);
  const record = await consumeToken(token, AuthTokenType.EMAIL_VERIFICATION);
  if (!record.user.isActive) throw new Error("ACCOUNT_INACTIVE");
  await db.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: new Date() } });
  return { message: "Email verified. You can now sign in." };
}

export async function requestPasswordReset(input: unknown) {
  const { email } = z.object({ email: emailSchema }).parse(input);
  await enforceRateLimit(await clientKey("password-reset"), 5, 60 * 60 * 1000);
  const user = await db.user.findUnique({ where: { email } });
  if (user && user.isActive) {
    await db.authToken.updateMany({ where: { userId: user.id, type: AuthTokenType.PASSWORD_RESET, usedAt: null }, data: { usedAt: new Date() } });
    const token = await issueToken(user.id, AuthTokenType.PASSWORD_RESET, PASSWORD_RESET_TTL_MINUTES * 60000);
    await sendActionEmail(email, "Reset your Marketplace password", `${appUrl()}/reset-password?token=${token}`, "Use this link to choose a new password. It expires in 30 minutes.");
  }
  return { message: "If an account exists for that email, a password reset link has been sent." };
}

export async function resetPassword(input: unknown) {
  const data = z.object({ token: tokenSchema, password: passwordSchema }).parse(input);
  const record = await consumeToken(data.token, AuthTokenType.PASSWORD_RESET);
  await db.user.update({ where: { id: record.userId }, data: { passwordHash: await hashPassword(data.password), passwordChangedAt: new Date() } });
  await revokeAllSessions(record.userId);
  await db.authToken.updateMany({ where: { userId: record.userId, usedAt: null }, data: { usedAt: new Date() } });
  return { message: "Password reset successfully. Sign in with your new password." };
}

export async function changePassword(input: unknown) {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  const data = z.object({ currentPassword: z.string().min(1), newPassword: passwordSchema }).parse(input);
  if (!await verifyPassword(data.currentPassword, user.passwordHash)) throw new Error("CURRENT_PASSWORD_INCORRECT");
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(data.newPassword), passwordChangedAt: new Date() } });
  await revokeAllSessions(user.id);
  (await cookies()).delete(SESSION_COOKIE);
  await createSession(user.id);
  return { message: "Password changed successfully." };
}

export async function updateProfile(input: unknown) {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  const data = z.object({ name: nameSchema, email: emailSchema }).parse(input);
  if (data.email !== user.email) {
    const existing = await db.user.findUnique({ where: { email: data.email } });
    if (existing) throw new Error("EMAIL_ALREADY_REGISTERED");
    await db.user.update({ where: { id: user.id }, data: { name: data.name, pendingEmail: data.email } });
    const token = await issueToken(user.id, AuthTokenType.EMAIL_CHANGE, EMAIL_CHANGE_TTL_HOURS * 3600000, { email: data.email });
    await sendActionEmail(data.email, "Confirm your new Marketplace email", `${appUrl()}/verify-email-change?token=${token}`, "Confirm this address to update the email on your account.");
    return { message: "Profile name updated. Check your new email address to confirm the change." };
  }
  const updated = await db.user.update({ where: { id: user.id }, data: { name: data.name } });
  return { id: updated.id, name: updated.name, email: updated.email };
}

export async function verifyEmailChange(input: unknown) {
  const { token } = z.object({ token: tokenSchema }).parse(input);
  const record = await consumeToken(token, AuthTokenType.EMAIL_CHANGE);
  const payload = record.payload as { email?: string } | null;
  if (!payload?.email || payload.email !== record.user.pendingEmail) throw new Error("INVALID_OR_EXPIRED_TOKEN");
  const collision = await db.user.findUnique({ where: { email: payload.email } });
  if (collision && collision.id !== record.userId) throw new Error("EMAIL_ALREADY_REGISTERED");
  const updated = await db.user.update({ where: { id: record.userId }, data: { email: payload.email, pendingEmail: null, emailVerifiedAt: new Date() } });
  return { id: updated.id, name: updated.name, email: updated.email };
}

export async function deactivateAccount(input: unknown) {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  const { password } = z.object({ password: z.string().min(1) }).parse(input);
  if (!await verifyPassword(password, user.passwordHash)) throw new Error("CURRENT_PASSWORD_INCORRECT");
  await db.user.update({ where: { id: user.id }, data: { isActive: false } });
  await revokeAllSessions(user.id);
  await db.authToken.updateMany({ where: { userId: user.id, usedAt: null }, data: { usedAt: new Date() } });
  const token = await issueToken(user.id, AuthTokenType.ACCOUNT_REACTIVATION, REACTIVATION_TTL_HOURS * 3600000);
  await sendActionEmail(user.email, "Reactivate your Marketplace account", `${appUrl()}/reactivate-account?token=${token}`, "Your account has been deactivated. Use this link to reactivate it within 24 hours.");
  (await cookies()).delete(SESSION_COOKIE);
  return { message: "Account deactivated. A reactivation link has been sent to your email." };
}

export async function reactivateAccount(input: unknown) {
  const { token } = z.object({ token: tokenSchema }).parse(input);
  const record = await consumeToken(token, AuthTokenType.ACCOUNT_REACTIVATION);
  await db.user.update({ where: { id: record.userId }, data: { isActive: true } });
  return { message: "Account reactivated. You can now sign in." };
}
