import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicProduct } from "@/server/products/service";
import { getCurrentUser } from "@/server/auth/service";
import { translateCategory } from "@/lib/fa";
import { AddToCartButton } from "@/components/add-to-cart-button";

const toman = (value: number) => new Intl.NumberFormat("fa-IR").format(value);

export default async function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product,user] = await Promise.all([getPublicProduct(id),getCurrentUser()]);
  if (!product) notFound();
  return <main className="account-wrap"><nav className="nav"><Link className="brand" href="/">بازارچه</Link><div className="nav-links"><Link href="/products">همه محصولات</Link><Link href="/cart">سبد خرید</Link>{user && <Link href="/account/products">محصولات من</Link>}</div></nav>
    <article className="product-detail"><div className="detail-gallery">{product.images.length ? product.images.map((image,index)=><img src={`/api/product-images/${image.id}`} alt={`تصویر ${index+1} ${product.title}`} key={image.id}/>) : <div className="product-placeholder">بدون تصویر</div>}</div>
      <div className="detail-copy"><span className={`status status-${product.status.toLowerCase()}`}>{product.status === "OUT_OF_STOCK" ? "ناموجود" : "موجود"}</span><h1>{product.title}</h1><p className="muted">{translateCategory(product.category?.name)}</p><h2>{toman(Number(product.price))} تومان</h2><p>{product.description}</p><div className="seller-card"><span className="muted">فروشنده</span><strong>{product.owner.name}</strong><span className="muted">شناسه فروشنده: {product.owner.id}</span></div><p className="muted">موجودی: {new Intl.NumberFormat("fa-IR").format(product.stock)} عدد</p>{product.status === "OUT_OF_STOCK" && <p className="notice">این محصول در حال حاضر موجود نیست.</p>}<AddToCartButton productId={product.id} signedIn={!!user} available={product.status === "ACTIVE" && product.stock > 0}/></div>
    </article>
  </main>;
}
