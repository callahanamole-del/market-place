import { NextRequest, NextResponse } from "next/server";
import { logout } from "@/server/auth/service";

export async function POST(request: NextRequest) {
  await logout();
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
