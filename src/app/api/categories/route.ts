import { NextResponse } from "next/server";
import { listCategories } from "@/server/products/service";

export async function GET() {
  return NextResponse.json(await listCategories(), { headers: { "Cache-Control": "public, max-age=3600" } });
}
