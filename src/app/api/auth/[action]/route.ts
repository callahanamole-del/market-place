import { NextRequest, NextResponse } from "next/server";
import * as auth from "@/server/auth/service";

export const runtime = "nodejs";

const handlers: Record<string, (body: unknown) => Promise<unknown>> = {
  register: auth.register,
  login: auth.login,
  logout: async () => { await auth.logout(); return { message: "Signed out." }; },
  "resend-verification": auth.resendVerification,
  "verify-email": auth.verifyEmail,
  "forgot-password": auth.requestPasswordReset,
  "reset-password": auth.resetPassword,
  "change-password": auth.changePassword,
  "update-profile": auth.updateProfile,
  "verify-email-change": auth.verifyEmailChange,
  deactivate: auth.deactivateAccount,
  reactivate: auth.reactivateAccount
};

export async function POST(request: NextRequest, context: { params: Promise<{ action: string }> }) {
  try {
    const { action } = await context.params;
    const handler = handlers[action];
    if (!handler) return NextResponse.json({ error: "Not found." }, { status: 404 });
    const result = await handler(await request.json());
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error.";
    const status =
      message === "UNAUTHENTICATED" ? 401 :
      message === "RATE_LIMITED" ? 429 :
      message === "EMAIL_ALREADY_REGISTERED" ? 409 :
      message === "INVALID_CREDENTIALS" ? 401 :
      message === "EMAIL_NOT_VERIFIED" ? 403 :
      message === "CURRENT_PASSWORD_INCORRECT" ? 400 :
      message === "ACCOUNT_INACTIVE" ? 403 :
      message === "INVALID_OR_EXPIRED_TOKEN" ? 400 :
      message.includes("Invalid") || message.includes("required") || message.includes("Too") ? 400 : 500;
    if (status === 500) console.error("Authentication request failed:", error);
    const publicMessage = status === 500 ? "The request could not be completed. Please try again later." :
      message === "INVALID_CREDENTIALS" ? "Email or password is incorrect." :
      message === "INVALID_OR_EXPIRED_TOKEN" ? "This link is invalid or has expired. Request a new one." : message;
    return NextResponse.json({ error: publicMessage }, { status });
  }
}

export async function GET(_request: NextRequest, context: { params: Promise<{ action: string }> }) {
  const { action } = await context.params;
  if (action !== "me") return NextResponse.json({ error: "Not found." }, { status: 404 });
  const user = await auth.getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthenticated." }, { status: 401 });
  return NextResponse.json({ id: user.id, name: user.name, email: user.email, emailVerified: Boolean(user.emailVerifiedAt), isActive: user.isActive });
}
