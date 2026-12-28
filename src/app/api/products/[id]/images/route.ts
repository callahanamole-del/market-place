import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { addProductImages, getOwnedProduct, reorderProductImages } from "@/server/products/service";

export const runtime = "nodejs";
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_IMAGES = 5;
type Context = { params: Promise<{ id: string }> };

function detectImage(bytes: Uint8Array): { mimeType: string; extension: string } | null {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return { mimeType: "image/png", extension: "png" };
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { mimeType: "image/jpeg", extension: "jpg" };
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0,4)) === "RIFF" && String.fromCharCode(...bytes.slice(8,12)) === "WEBP") return { mimeType: "image/webp", extension: "webp" };
  return null;
}

export async function POST(request: NextRequest, context: Context) {
  const written: string[] = [];
  try {
    const { id } = await context.params;
    const product = await getOwnedProduct(id);
    const form = await request.formData();
    const files = form.getAll("images").filter((value): value is File => value instanceof File);
    if (!files.length) throw new Error("NO_IMAGES_SELECTED");
    if (files.length + product.images.length > MAX_IMAGES) throw new Error("IMAGE_LIMIT_REACHED");
    const directory = path.join(process.cwd(), "var", "uploads", "products", product.id);
    await mkdir(directory, { recursive: true });
    const metadata = [];
    for (const file of files) {
      if (file.size <= 0 || file.size > MAX_BYTES) throw new Error("IMAGE_SIZE_INVALID");
      const bytes = new Uint8Array(await file.arrayBuffer());
      const detected = detectImage(bytes);
      if (!detected || (file.type && file.type !== detected.mimeType)) throw new Error("IMAGE_TYPE_INVALID");
      const storageKey = `${product.id}/${randomUUID()}.${detected.extension}`;
      const fullPath = path.join(process.cwd(), "var", "uploads", "products", storageKey);
      await writeFile(fullPath, bytes, { flag: "wx" });
      written.push(fullPath);
      metadata.push({ storageKey, mimeType: detected.mimeType, size: bytes.byteLength });
    }
    const images = await addProductImages(product.id, metadata);
    return NextResponse.json({ images }, { status: 201 });
  } catch (error) {
    await Promise.all(written.map(file => unlink(file).catch(() => undefined)));
    return respond(error);
  }
}

export async function PATCH(request: NextRequest, context: Context) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    if (!Array.isArray(body.imageIds) || body.imageIds.some((id: unknown) => typeof id !== "string")) throw new Error("INVALID_IMAGE_ORDER");
    return NextResponse.json(await reorderProductImages(id, body.imageIds));
  } catch (error) { return respond(error); }
}

function respond(error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error.";
  const status = message === "UNAUTHENTICATED" ? 401 : message === "PRODUCT_NOT_FOUND" ? 404 :
    message.startsWith("IMAGE_") || message.startsWith("INVALID_") || message === "NO_IMAGES_SELECTED" ? 400 : 500;
  if (status === 500) console.error("Product image request failed:", error);
  return NextResponse.json({ error: status === 500 ? "The image request could not be completed." : message }, { status });
}
