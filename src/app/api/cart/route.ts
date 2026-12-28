import { NextRequest, NextResponse } from "next/server";
import { addToCart, getCart, removeFromCart, updateCartQuantity } from "@/server/cart/service";

export const runtime = "nodejs";
function respond(error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error.";
  const status = message === "UNAUTHENTICATED" ? 401 :
    message === "CART_ITEM_NOT_FOUND" ? 404 :
    message === "PRODUCT_UNAVAILABLE" || message === "PRICE_UNAVAILABLE" || message === "INSUFFICIENT_STOCK" || message === "CART_ITEMS_UNAVAILABLE" || message === "CART_EMPTY" ? 409 :
    message.includes("Invalid") || message.includes("Too") || message.includes("expected") ? 400 : 500;
  if (status === 500) console.error("Cart request failed:", error);
  return NextResponse.json({ error: status === 500 ? "درخواست سبد خرید انجام نشد." : message }, { status });
}
export async function GET() {
  try { return NextResponse.json(await getCart(), { headers: { "Cache-Control": "private, no-store" } }); }
  catch (error) { return respond(error); }
}
export async function POST(request: NextRequest) {
  try { return NextResponse.json(await addToCart(await request.json()), { status: 201 }); }
  catch (error) { return respond(error); }
}
export async function PATCH(request: NextRequest) {
  try { return NextResponse.json(await updateCartQuantity(await request.json())); }
  catch (error) { return respond(error); }
}
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json() as { productId?: string };
    if (!body.productId) return NextResponse.json({ error: "شناسه محصول الزامی است." }, { status: 400 });
    return NextResponse.json(await removeFromCart(body.productId));
  } catch (error) { return respond(error); }
}
