import "server-only";
import { ProductStatus, Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/server/db/client";
import { getCurrentUser } from "@/server/auth/service";
import { DEFAULT_PRODUCT_COLOR, PRODUCT_COLOR_VALUES } from "@/lib/product-colors";

const priceSchema = z.string().regex(/^\d{1,14}$/, "Price must be a non-negative whole number in toman.");
const productSchema = z.object({
  title: z.string().trim().max(120).nullable().optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  categoryId: z.string().min(1).nullable().optional(),
  price: priceSchema.nullable().optional(),
  color: z.enum(PRODUCT_COLOR_VALUES).optional(),
  stock: z.number().int().min(0).max(2_000_000_000).optional(),
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE"]).optional()
}).strict();

const publicStatuses: ProductStatus[] = [ProductStatus.ACTIVE, ProductStatus.OUT_OF_STOCK];
function publicProductWhere() {
  return { deletedAt: null, status: { in: publicStatuses }, owner: { isActive: true } } as const;
}
async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user;
}
async function requireOwnedProduct(productId: string, ownerId: string) {
  const product = await db.product.findFirst({
    where: { id: productId, ownerId, deletedAt: null },
    include: { images: { orderBy: { position: "asc" } }, category: true }
  });
  if (!product) throw new Error("PRODUCT_NOT_FOUND");
  return product;
}
function publicationStatus(stock: number) {
  return stock > 0 ? ProductStatus.ACTIVE : ProductStatus.OUT_OF_STOCK;
}
async function validatePublishable(input: {
  title: string | null; description: string | null; categoryId: string | null;
  price: Prisma.Decimal | null; stock: number;
}) {
  if (!input.title?.trim()) throw new Error("TITLE_REQUIRED");
  if (!input.description?.trim()) throw new Error("DESCRIPTION_REQUIRED");
  if (!input.categoryId || !await db.category.findUnique({ where: { id: input.categoryId } })) throw new Error("CATEGORY_REQUIRED");
  if (input.price === null || input.price.isNegative()) throw new Error("PRICE_REQUIRED");
  if (!Number.isInteger(input.stock) || input.stock < 0) throw new Error("INVALID_STOCK");
}
function toPrice(value: string | null | undefined) {
  if (value === undefined) return undefined;
  return value === null ? null : new Prisma.Decimal(value);
}

export async function listCategories() {
  return db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, slug: true, name: true } });
}
export async function listMyProducts() {
  const user = await requireUser();
  return db.product.findMany({
    where: { ownerId: user.id, deletedAt: null },
    include: { category: true, images: { orderBy: { position: "asc" }, take: 1 } },
    orderBy: { updatedAt: "desc" }
  });
}
export async function createProduct(input: unknown) {
  const user = await requireUser();
  const data = productSchema.parse(input);
  const title = data.title ?? null, description = data.description ?? null;
  const categoryId = data.categoryId ?? null, price = toPrice(data.price) ?? null;
  const color = data.color ?? DEFAULT_PRODUCT_COLOR;
  const stock = data.stock ?? 0;
  let status: ProductStatus = ProductStatus.DRAFT;
  if (data.status === "ACTIVE") {
    await validatePublishable({ title, description, categoryId, price, stock });
    status = publicationStatus(stock);
  } else if (data.status === "INACTIVE") status = ProductStatus.INACTIVE;
  if (categoryId && !await db.category.findUnique({ where: { id: categoryId } })) throw new Error("INVALID_CATEGORY");
  return db.product.create({
    data: { ownerId: user.id, title, description, categoryId, price, color, stock, status,
      publishedAt: status === ProductStatus.ACTIVE || status === ProductStatus.OUT_OF_STOCK ? new Date() : null },
    include: { category: true, images: true }
  });
}
export async function updateProduct(productId: string, input: unknown) {
  const user = await requireUser();
  const data = productSchema.parse(input);
  const current = await requireOwnedProduct(productId, user.id);
  const title = data.title === undefined ? current.title : data.title;
  const description = data.description === undefined ? current.description : data.description;
  const categoryId = data.categoryId === undefined ? current.categoryId : data.categoryId;
  const price = data.price === undefined ? current.price : toPrice(data.price) ?? null;
  const color = data.color ?? current.color ?? DEFAULT_PRODUCT_COLOR;
  const stock = data.stock ?? current.stock;
  let status = current.status;
  if (data.status === "DRAFT") status = ProductStatus.DRAFT;
  else if (data.status === "INACTIVE") status = ProductStatus.INACTIVE;
  else if (data.status === "ACTIVE") {
    await validatePublishable({ title, description, categoryId, price, stock });
    status = publicationStatus(stock);
  } else if (data.stock !== undefined && (current.status === ProductStatus.ACTIVE || current.status === ProductStatus.OUT_OF_STOCK)) {
    status = publicationStatus(stock);
  }
  if (categoryId && !await db.category.findUnique({ where: { id: categoryId } })) throw new Error("INVALID_CATEGORY");
  if (status === ProductStatus.ACTIVE || status === ProductStatus.OUT_OF_STOCK) await validatePublishable({ title, description, categoryId, price, stock });
  return db.product.update({
    where: { id: current.id },
    data: { title, description, categoryId, price, color, stock, status,
      ...(!current.publishedAt && (status === ProductStatus.ACTIVE || status === ProductStatus.OUT_OF_STOCK) ? { publishedAt: new Date() } : {}) },
    include: { category: true, images: { orderBy: { position: "asc" } } }
  });
}
export async function deactivateProduct(productId: string) {
  const user = await requireUser(), product = await requireOwnedProduct(productId, user.id);
  return db.product.update({ where: { id: product.id }, data: { status: ProductStatus.INACTIVE } });
}
export async function deleteProduct(productId: string) {
  const user = await requireUser(), product = await requireOwnedProduct(productId, user.id);
  await db.product.update({ where: { id: product.id }, data: { deletedAt: new Date() } });
  return { success: true };
}
export async function getOwnedProduct(productId: string) {
  const user = await requireUser();
  return requireOwnedProduct(productId, user.id);
}
export async function getPublicProducts() {
  return db.product.findMany({
    where: publicProductWhere(),
    include: { category: true, owner: { select: { id: true, name: true } }, images: { orderBy: { position: "asc" }, take: 1 } },
    orderBy: [{ publishedAt: "desc" }, { id: "asc" }]
  });
}
export async function getPublicProduct(productId: string) {
  return db.product.findFirst({
    where: { id: productId, ...publicProductWhere() },
    include: { category: true, owner: { select: { id: true, name: true } }, images: { orderBy: { position: "asc" } } }
  });
}
export async function getImageForRequest(imageId: string) {
  const image = await db.productImage.findUnique({
    where: { id: imageId },
    include: { product: { include: { owner: { select: { id: true, isActive: true } } } } }
  });
  if (!image || image.product.deletedAt || !image.product.owner.isActive) return null;
  if (publicStatuses.includes(image.product.status)) return image;
  const user = await getCurrentUser();
  return user?.id === image.product.ownerId ? image : null;
}
export async function addProductImages(productId: string, images: Array<{ storageKey: string; mimeType: string; size: number }>) {
  const user = await requireUser();
  const product = await requireOwnedProduct(productId, user.id);
  if (product.images.length + images.length > 5) throw new Error("IMAGE_LIMIT_REACHED");
  const start = product.images.length;
  return db.$transaction(async tx => {
    const rows = [];
    for (let index = 0; index < images.length; index++) {
      rows.push(await tx.productImage.create({
        data: { productId: product.id, storageKey: images[index].storageKey, mimeType: images[index].mimeType, size: images[index].size, position: start + index }
      }));
    }
    return rows;
  });
}
export async function removeProductImage(productId: string, imageId: string) {
  const product = await getOwnedProduct(productId), image = product.images.find(item => item.id === imageId);
  if (!image) throw new Error("IMAGE_NOT_FOUND");
  await db.productImage.delete({ where: { id: image.id } });
  const remaining = product.images.filter(item => item.id !== image.id);
  await db.$transaction(remaining.map((item, index) => db.productImage.update({ where: { id: item.id }, data: { position: index } })));
  return image;
}
export async function reorderProductImages(productId: string, imageIds: string[]) {
  const product = await getOwnedProduct(productId);
  if (imageIds.length !== product.images.length || new Set(imageIds).size !== imageIds.length ||
      imageIds.some(id => !product.images.some(image => image.id === id))) throw new Error("INVALID_IMAGE_ORDER");
  await db.$transaction(imageIds.map((id, position) => db.productImage.update({ where: { id }, data: { position } })));
  return { success: true };
}

export type CatalogSort = "newest" | "price_asc" | "price_desc";
export async function getProductCatalog(input: {
  q?: string; category?: string; minPrice?: string; maxPrice?: string; sort?: string; page?: string;
}) {
  const keyword = (input.q ?? "").trim();
  if (keyword.length > 100) throw new Error("SEARCH_TOO_LONG");
  const categoryId = (input.category ?? "").trim();
  const minRaw = (input.minPrice ?? "").trim(), maxRaw = (input.maxPrice ?? "").trim();
  const validPrice = (v: string) => /^\d{1,14}$/.test(v);
  if (minRaw && !validPrice(minRaw)) throw new Error("INVALID_MIN_PRICE");
  if (maxRaw && !validPrice(maxRaw)) throw new Error("INVALID_MAX_PRICE");
  if (minRaw && maxRaw && BigInt(minRaw) > BigInt(maxRaw)) throw new Error("MIN_PRICE_EXCEEDS_MAX");
  const sort = (input.sort || "newest") as CatalogSort;
  if (!["newest", "price_asc", "price_desc"].includes(sort)) throw new Error("INVALID_SORT");
  const pageRaw = input.page ?? "1";
  if (!/^\d+$/.test(pageRaw) || Number(pageRaw) < 1 || Number(pageRaw) > 1_000_000) throw new Error("INVALID_PAGE");
  const page = Number(pageRaw), pageSize = 12;
  if (categoryId && !await db.category.findUnique({ where: { id: categoryId }, select: { id: true } })) throw new Error("INVALID_CATEGORY");
  const where: Prisma.ProductWhereInput = {
    ...publicProductWhere(),
    ...(keyword ? { title: { contains: keyword, mode: "insensitive" } } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(minRaw || maxRaw ? { price: { ...(minRaw ? { gte: new Prisma.Decimal(minRaw) } : {}), ...(maxRaw ? { lte: new Prisma.Decimal(maxRaw) } : {}) } } : {})
  };
  const orderBy: Prisma.ProductOrderByWithRelationInput[] = sort === "price_asc"
    ? [{ price: "asc" }, { id: "asc" }]
    : sort === "price_desc" ? [{ price: "desc" }, { id: "asc" }]
    : [{ publishedAt: "desc" }, { id: "asc" }];
  const [total, products] = await db.$transaction([
    db.product.count({ where }),
    db.product.findMany({
      where, orderBy, skip: (page - 1) * pageSize, take: pageSize,
      include: { category: true, owner: { select: { id: true, name: true } }, images: { orderBy: { position: "asc" }, take: 1 } }
    })
  ]);
  return { products, total, page, pageSize, totalPages: Math.ceil(total / pageSize), sort };
}
