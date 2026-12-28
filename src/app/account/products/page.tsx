import Link from "next/link";
import { redirect } from "next/navigation";
import { listMyProducts } from "@/server/products/service";
import { getCurrentUser } from "@/server/auth/service";
import { translateCategory } from "@/lib/fa";

const labels: Record<string,string> = { DRAFT: "پیش‌نویس", ACTIVE: "فعال", INACTIVE: "غیرفعال", OUT_OF_STOCK: "ناموجود" };
const toman = (value: number) => new Intl.NumberFormat("fa-IR").format(value);

export default async function MyProductsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const products = await listMyProducts();
  return <main className="account-wrap">
    <nav className="nav"><Link className="brand" href="/">بازارچه</Link><div className="nav-links"><Link href="/account">حساب کاربری</Link><Link href="/">صفحه اصلی</Link></div></nav>
    <div className="page-heading"><div><h1>محصولات من</h1><p className="muted">محصولات ثبت‌شده در حساب خود را مدیریت کنید.</p></div><Link className="button" href="/account/products/new">افزودن محصول</Link></div>
    {products.length === 0 ? <section className="empty-panel"><h2>فروش را شروع کنید</h2><p className="muted">هنوز محصولی ثبت نکرده‌اید. همه کاربران می‌توانند بدون ثبت‌نام فروشنده، محصول اضافه کنند.</p><Link className="button" href="/account/products/new">ثبت اولین محصول</Link></section> :
      <div className="seller-products">{products.map(product=><article className="seller-product" key={product.id}>
        {product.images[0] ? <img src={`/api/product-images/${product.images[0].id}`} alt=""/> : <div className="product-placeholder">بدون تصویر</div>}
        <div className="seller-product-info"><span className={`status status-${product.status.toLowerCase()}`}>{labels[product.status]}</span><h2>{product.title || "پیش‌نویس بدون عنوان"}</h2><p className="muted">{translateCategory(product.category?.name)} · موجودی: {toman(product.stock)}</p><strong>{product.price === null ? "بدون قیمت" : `${toman(Number(product.price))} تومان`}</strong></div>
        <div className="seller-product-actions"><Link className="button button-secondary" href={`/account/products/${product.id}/edit`}>مدیریت</Link><Link className="text-link" href={`/products/${product.id}`}>مشاهده صفحه محصول</Link></div>
      </article>)}</div>}
  </main>;
}
