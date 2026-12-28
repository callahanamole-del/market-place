import Link from "next/link";
import { getCurrentUser } from "@/server/auth/service";
import { getPublicProducts } from "@/server/products/service";

const toman = (value: number) => new Intl.NumberFormat("fa-IR").format(value);

export default async function HomePage() {
  const [user, products] = await Promise.all([getCurrentUser(), getPublicProducts()]);
  return <main className="home">
    <nav className="nav"><Link className="brand" href="/">بازارچه</Link><div className="nav-links">
      <Link href="/products">مشاهده محصولات</Link><Link href="/cart">سبد خرید</Link>
      {user ? <><Link href="/account/products">محصولات من</Link><Link href="/account">حساب کاربری</Link><form action="/api/auth/logout" method="post"><button className="link-button">خروج</button></form></> : <><Link href="/login">ورود</Link><Link className="button small" href="/register">ثبت‌نام</Link></>}
    </div></nav>
    <section className="hero"><span className="eyebrow">بازارچه‌ای برای همه</span><h1>چیزی که دنبالش هستی را<br/><em>اینجا پیدا کن.</em></h1><p>با یک حساب کاربری خرید کن یا محصولاتت را برای فروش ثبت کن. برای فروش نیازی به ثبت‌نام جداگانه نیست.</p>
      <div className="hero-actions"><Link className="button" href={user ? "/account/products/new" : "/register"}>{user ? "ثبت محصول جدید" : "شروع کنید"}</Link><Link className="text-link" href="/products">دیدن محصولات ←</Link></div>
    </section>
    {products.length > 0 && <section className="home-featured"><div className="page-heading"><h2>تازه‌ترین محصولات</h2><Link className="text-link" href="/products">مشاهده همه ←</Link></div><div className="public-product-grid">{products.slice(0,3).map(product=><Link className="public-product-card" href={`/products/${product.id}`} key={product.id}>{product.images[0]?<img src={`/api/product-images/${product.images[0].id}`} alt={product.title||"محصول"}/>:<div className="product-placeholder">بدون تصویر</div>}<div className="public-product-copy"><h3>{product.title}</h3><p className="muted">{product.owner.name}</p><strong>{toman(Number(product.price))} تومان</strong></div></Link>)}</div></section>}
    <footer>خرید و فروش آسان، امن و مطمئن.</footer>
  </main>;
}
