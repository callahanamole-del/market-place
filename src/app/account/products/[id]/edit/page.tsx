import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/service";
import { getOwnedProduct, listCategories } from "@/server/products/service";
import { ProductForm } from "@/components/product-form";
import { DeleteProductButton } from "@/components/delete-product-button";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  if (!await getCurrentUser()) redirect("/login");
  const { id } = await params;
  let product;
  try { product = await getOwnedProduct(id); } catch { notFound(); }
  const categories = await listCategories();
  return <main className="account-wrap"><nav className="nav"><Link className="brand" href="/">بازارچه</Link><Link href="/account/products">محصولات من</Link></nav><h1 className="page-title">مدیریت محصول</h1><section className="account-panel"><ProductForm categories={categories} product={{ id: product.id, title: product.title, description: product.description, categoryId: product.categoryId, price: product.price?.toString() ?? null, stock: product.stock, status: product.status, color: product.color, images: product.images.map(image=>({id:image.id,position:image.position})) }}/><div className="delete-product-form"><DeleteProductButton productId={product.id}/></div></section></main>;
}
