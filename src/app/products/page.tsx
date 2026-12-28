import Link from "next/link";
import { getPublicProducts } from "@/server/products/service";
import { getCurrentUser } from "@/server/auth/service";
import { translateCategory } from "@/lib/fa";

const toman = (value: number) => new Intl.NumberFormat("fa-IR").format(value);

export default async function ProductsPage() {
  const [products, user] = await Promise.all([getPublicProducts(), getCurrentUser()]);
  return <main className="account-wrap">
    <nav className="nav"><Link className="brand" href="/">بازارچه</Link><div className="nav-links">{user ? <><Link href="/account/products">محصولات من</Link><Link href="/account">حساب کاربری</Link></> : <><Link href="/login">ورود</Link><Link href="/register">ثبت‌نام</Link></>}</div></nav>
    <div className="page-heading"><div><h1>جست‌وجوی محصولات</h1><p className="muted">محصولات ارائه‌شده توسط اعضای بازارچه را ببینید.</p></div>{user && <Link className="button" href="/account/products/new">ثبت محصول</Link>}</div>
    {products.length === 0 ? <section className="empty-panel"><h2>هنوز محصولی منتشر نشده است</h2><p className="muted">اولین محصول را شما ثبت کنید. همه کاربران می‌توانند فروشنده باشند.</p><Link className="button" href={user ? "/account/products/new" : "/register"}>{user ? "ثبت محصول" : "ایجاد حساب کاربری"}</Link></section> :
    <div className="public-product-grid">{products.map(product=><Link className="public-product-card" href={`/products/${product.id}`} key={product.id}>
      {product.images[0] ? <img src={`/api/product-images/${product.images[0].id}`} alt={product.title || "محصول"}/> : <div className="product-placeholder">بدون تصویر</div>}
      <div className="public-product-copy"><span className={`status status-${product.status.toLowerCase()}`}>{product.status === "OUT_OF_STOCK" ? "ناموجود" : "موجود"}</span><h2>{product.title}</h2><p className="muted">{translateCategory(product.category?.name)} · فروشنده: {product.owner.name}</p><strong>{toman(Number(product.price))} تومان</strong></div>
    </Link>)}</div>}
  </main>;
}
