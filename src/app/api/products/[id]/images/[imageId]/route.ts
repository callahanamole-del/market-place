import { NextResponse } from "next/server";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { removeProductImage } from "@/server/products/service";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string; imageId: string }> };

export async function DELETE(_request: Request, context: Context) {
  try {
    const { id, imageId } = await context.params;
    const image = await removeProductImage(id, imageId);
    const fullPath = path.join(process.cwd(), "var", "uploads", "products", image.storageKey);
    await unlink(fullPath).catch(() => undefined);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error.";
    const status = message === "UNAUTHENTICATED" ? 401 : message === "PRODUCT_NOT_FOUND" || message === "IMAGE_NOT_FOUND" ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
