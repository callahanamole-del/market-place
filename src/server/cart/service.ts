import "server-only";
import { ProductStatus, Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/server/db/client";
import { getCurrentUser } from "@/server/auth/service";

const quantitySchema = z.number().int().min(1).max(2_000_000_000);
async function ownerId() {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user.id;
}
async function ensureCart(userId: string) {
  return db.cart.upsert({ where: { userId }, create: { userId }, update: {} });
}
function canBuy(product: { status: ProductStatus; stock: number; deletedAt: Date | null; owner: { isActive: boolean } }, quantity: number) {
  return !product.deletedAt && product.owner.isActive && product.status === ProductStatus.ACTIVE && product.stock >= quantity;
}
export async function getCart() {
  const userId = await ownerId();
  const cart = await ensureCart(userId);
  const items = await db.cartItem.findMany({
    where: { cartId: cart.id }, orderBy: { createdAt: "asc" },
    include: { product: { include: { owner: { select: { id: true, name: true, isActive: true } }, category: true, images: { orderBy: { position: "asc" }, take: 1 } } } }
  });
  let subtotal = new Prisma.Decimal(0), unresolvedPrice = false;
  const priceRefreshes: Array<{id:string; price:Prisma.Decimal}> = [];
  const lines = items.map(item => {
    const p = item.product;
    const visible = !p.deletedAt && p.owner.isActive && p.status !== ProductStatus.INACTIVE && p.status !== ProductStatus.DRAFT;
    const price = visible && p.price !== null ? p.price : null;
    if (price === null) unresolvedPrice = true;
    else {
      subtotal = subtotal.add(price.mul(item.quantity));
      if (item.priceSnapshot !== null && !item.priceSnapshot.equals(price)) priceRefreshes.push({id:item.id,price});
    }
    return {
      id: item.id, productId: item.productId, quantity: item.quantity,
      product: visible ? { id: p.id, title: p.title || "محصول", price: p.price?.toString() ?? null, stock: p.stock,
        status: p.status, categoryName: p.category?.name ?? null, ownerName: p.owner.name,
        imageId: p.images[0]?.id ?? null } : null,
      lineTotal: price === null ? null : price.mul(item.quantity).toString(),
      priceChanged: price !== null && item.priceSnapshot !== null && !item.priceSnapshot.equals(price),
      available: visible && canBuy(p, item.quantity),
      availabilityMessage: !visible ? "این محصول دیگر در دسترس نیست." :
        p.status !== ProductStatus.ACTIVE ? "این محصول در حال حاضر قابل خرید نیست." :
        p.stock < item.quantity ? "موجودی محصول برای تعداد انتخاب‌شده کافی نیست." : null
    };
  });
  if (priceRefreshes.length) await db.$transaction(priceRefreshes.map(x=>db.cartItem.update({where:{id:x.id},data:{priceSnapshot:x.price}})));
  return { items: lines, subtotal: unresolvedPrice ? null : subtotal.toString(), total: unresolvedPrice ? null : subtotal.toString(),
    currency: "تومان", isEstimate: true, canCheckout: lines.length > 0 && !unresolvedPrice && lines.every(x => x.available) };
}
export async function addToCart(input: unknown) {
  const data = z.object({ productId: z.string().min(1), quantity: quantitySchema.default(1) }).strict().parse(input);
  const userId = await ownerId();
  return db.$transaction(async tx => {
    const product = await tx.product.findFirst({ where: { id: data.productId, deletedAt: null, status: ProductStatus.ACTIVE, owner: { isActive: true } }, select: { id: true, stock: true, price: true } });
    if (!product) throw new Error("PRODUCT_UNAVAILABLE");
    if (product.price === null) throw new Error("PRICE_UNAVAILABLE");
    const cart = await tx.cart.upsert({ where: { userId }, create: { userId }, update: {} });
    const existing = await tx.cartItem.findUnique({ where: { cartId_productId: { cartId: cart.id, productId: product.id } } });
    const quantity = (existing?.quantity ?? 0) + data.quantity;
    if (quantity > product.stock) throw new Error("INSUFFICIENT_STOCK");
    await tx.cartItem.upsert({
      where: { cartId_productId: { cartId: cart.id, productId: product.id } },
      create: { cartId: cart.id, productId: product.id, quantity, priceSnapshot: product.price },
      update: { quantity, priceSnapshot: product.price }
    });
    return { success: true };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}
export async function updateCartQuantity(input: unknown) {
  const data = z.object({ productId: z.string().min(1), quantity: quantitySchema }).strict().parse(input);
  const userId = await ownerId();
  return db.$transaction(async tx => {
    const cart = await tx.cart.findUnique({ where: { userId } });
    if (!cart) throw new Error("CART_ITEM_NOT_FOUND");
    const item = await tx.cartItem.findUnique({ where: { cartId_productId: { cartId: cart.id, productId: data.productId } },
      include: { product: { include: { owner: { select: { isActive: true } } } } } });
    if (!item) throw new Error("CART_ITEM_NOT_FOUND");
    if (!canBuy(item.product, data.quantity)) throw new Error("INSUFFICIENT_STOCK");
    await tx.cartItem.update({ where: { id: item.id }, data: { quantity: data.quantity, priceSnapshot: item.product.price } });
    return { success: true };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}
export async function removeFromCart(productId: string) {
  const userId = await ownerId();
  const cart = await db.cart.findUnique({ where: { userId } });
  if (!cart) return { success: true };
  await db.cartItem.deleteMany({ where: { cartId: cart.id, productId } });
  return { success: true };
}
export async function validateCartForCheckout() {
  const cart = await getCart();
  if (!cart.items.length) throw new Error("CART_EMPTY");
  const unavailable = cart.items.filter(item => !item.available).map(item => ({ productId: item.productId, message: item.availabilityMessage }));
  if (unavailable.length) throw new Error("CART_ITEMS_UNAVAILABLE");
  return { valid: true, items: cart.items.length, subtotal: cart.subtotal, total: cart.total, currency: cart.currency, isEstimate: true };
}
