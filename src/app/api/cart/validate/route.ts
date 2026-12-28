import { NextResponse } from "next/server";
import { validateCartForCheckout } from "@/server/cart/service";
export const runtime = "nodejs";
export async function POST() {
  try { return NextResponse.json(await validateCartForCheckout()); }
  catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error.";
    const status = message === "UNAUTHENTICATED" ? 401 : message === "CART_EMPTY" ? 400 : message === "CART_ITEMS_UNAVAILABLE" ? 409 : 500;
    if (status === 500) console.error("Cart validation failed:", error);
    return NextResponse.json({ error: status === 500 ? "اعتبارسنجی سبد خرید انجام نشد." : message }, { status });
  }
}
