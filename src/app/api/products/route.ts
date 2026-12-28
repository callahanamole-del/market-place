import { NextRequest, NextResponse } from "next/server";
import { createProduct, listMyProducts } from "@/server/products/service";

export const runtime = "nodejs";

export async function GET() {
  try { return NextResponse.json(await listMyProducts()); }
  catch (error) { return errorResponse(error); }
}

export async function POST(request: NextRequest) {
  try { return NextResponse.json(await createProduct(await request.json()), { status: 201 }); }
  catch (error) { return errorResponse(error); }
}

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error.";
  const status = message === "UNAUTHENTICATED" ? 401 : message === "PRODUCT_NOT_FOUND" ? 404 :
    message.startsWith("TITLE_") || message.startsWith("DESCRIPTION_") || message.startsWith("CATEGORY_") ||
    message.startsWith("PRICE_") || message.startsWith("INVALID_") || message.includes("Too") || message.includes("Invalid") ? 400 : 500;
  if (status === 500) console.error("Product request failed:", error);
  return NextResponse.json({ error: status === 500 ? "The request could not be completed." : message }, { status });
}
