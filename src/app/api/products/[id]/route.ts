import { NextRequest, NextResponse } from "next/server";
import { deactivateProduct, deleteProduct, updateProduct } from "@/server/products/service";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    if (body?.status === "INACTIVE" && Object.keys(body).length === 1) return NextResponse.json(await deactivateProduct(id));
    return NextResponse.json(await updateProduct(id, body));
  } catch (error) { return respond(error); }
}

export async function DELETE(_request: NextRequest, context: Context) {
  try { return NextResponse.json(await deleteProduct((await context.params).id)); }
  catch (error) { return respond(error); }
}

function respond(error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error.";
  const status = message === "UNAUTHENTICATED" ? 401 : message === "PRODUCT_NOT_FOUND" ? 404 :
    message === "TITLE_REQUIRED" || message === "DESCRIPTION_REQUIRED" || message === "CATEGORY_REQUIRED" ||
    message === "PRICE_REQUIRED" || message.startsWith("INVALID_") || message.includes("Too") ? 400 : 500;
  if (status === 500) console.error("Product update failed:", error);
  return NextResponse.json({ error: status === 500 ? "The request could not be completed." : message }, { status });
}
