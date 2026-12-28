import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getImageForRequest } from "@/server/products/service";

export const runtime = "nodejs";
type Context = { params: Promise<{ imageId: string }> };

export async function GET(_request: Request, context: Context) {
  const image = await getImageForRequest((await context.params).imageId);
  if (!image) return NextResponse.json({ error: "Image not found." }, { status: 404 });
  try {
    const file = await readFile(path.join(process.cwd(), "var", "uploads", "products", image.storageKey));
    const isPublic = image.product.status === "ACTIVE" || image.product.status === "OUT_OF_STOCK";
    return new NextResponse(new Uint8Array(file), { headers: {
      "Content-Type": image.mimeType,
      "Content-Length": String(file.byteLength),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": isPublic ? "public, max-age=3600" : "private, no-store"
    }});
  } catch {
    return NextResponse.json({ error: "Image not found." }, { status: 404 });
  }
}
