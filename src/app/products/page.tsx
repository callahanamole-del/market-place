import Link from "next/link";
import type { CSSProperties } from "react";
import { getCurrentUser } from "@/server/auth/service";
import { listCategories, getProductCatalog } from "@/server/products/service";
import { translateCategory } from "@/lib/fa";
import { DEFAULT_PRODUCT_COLOR } from "@/lib/product-colors";

type Search = { q?: string; category?: string; minPrice?: string; maxPrice?: string; sort?: string; page?: string };
type RawSearch = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
const toman = (value: string | number) => new Intl.NumberFormat("fa-IR").format(Number(value));
function hrefFor(search: Search, page: number) {
  const params = new URLSearchParams();
  if (search.q) params.set("q", search.q);
  if (search.category) params.set("category", search.category);
  if (search.minPrice) params.set("minPrice", search.minPrice);
  if (search.maxPrice) params.set("maxPrice", search.maxPrice);
  if (search.sort && search.sort !== "newest") params.set("sort", search.sort);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}
export default async function ProductsPage({ searchParams }: { searchParams?: Promise<RawSearch> }) {
  const raw = await searchParams ?? {};
  const search: Search = { q:first(raw.q), category:first(raw.category), minPrice:first(raw.minPrice), maxPrice:first(raw.maxPrice), sort:first(raw.sort), page:first(raw.page) };
  const [user, categories] = await Promise.all([getCurrentUser(), listCategories()]);
  let result;
  let error = "";
  let requestFailed = false;
  try { result = await getProductCatalog(search); }
  catch (e) {
    error = e instanceof Error ? e.message : "خطایی رخ داد.";
    requestFailed = !["SEARCH_TOO_LONG","INVALID_MIN_PRICE","INVALID_MAX_PRICE","MIN_PRICE_EXCEEDS_MAX","INVALID_SORT","INVALID_PAGE","INVALID_CATEGORY"].includes(error);
  }
  return <main className="account-wrap">
    <nav className="nav"><Link className="brand" href="/">بازارچه</Link><div className="nav-links"><Link href="/cart">سبد خرید</Link>{user ? <><Link href="/account/products">محصولات من</Link><Link href="/account">حساب کاربری</Link></> : <><Link href="/login">ورود</Link><Link href="/register">ثبت‌نام</Link></>}</div></nav>
    <div className="page-heading"><div><h1>جست‌وجوی محصولات</h1><p className="muted">محصولات منتشرشده در بازارچه را جست‌وجو و مقایسه کنید.</p></div>{user && <Link className="button" href="/account/products/new">ثبت محصول</Link>}</div>
    <form className="catalog-filters" action="/products" method="get">
      <label className="catalog-search">جست‌وجوی نام محصول<input name="q" defaultValue={search.q} maxLength={100} placeholder="مثلاً کفش، کتاب یا لپ‌تاپ"/></label>
      <label>دسته‌بندی<select name="category" defaultValue={search.category || ""}><option value="">همه دسته‌ها</option>{categories.map(category=><option key={category.id} value={category.id}>{translateCategory(category.name)}</option>)}</select></label>
      <label>حداقل قیمت (تومان)<input name="minPrice" inputMode="numeric" defaultValue={search.minPrice} placeholder="بدون محدودیت"/></label>
      <label>حداکثر قیمت (تومان)<input name="maxPrice" inputMode="numeric" defaultValue={search.maxPrice} placeholder="بدون محدودیت"/></label>
      <label>مرتب‌سازی<select name="sort" defaultValue={search.sort || "newest"}><option value="newest">جدیدترین</option><option value="price_asc">ارزان‌ترین</option><option value="price_desc">گران‌ترین</option></select></label>
      <div className="catalog-filter-actions"><button className="button" type="submit">اعمال فیلترها</button><Link className="text-link" href="/products">پاک کردن فیلترها</Link></div>
    </form>
    {error ? <section className="empty-panel"><h2>{requestFailed ? "دریافت محصولات با خطا روبه‌رو شد" : "فیلترهای واردشده معتبر نیستند"}</h2><p className="notice">{requestFailed ? "لطفاً دوباره تلاش کنید." : error}</p><p className="muted">{requestFailed ? "فیلترهای فعلی حفظ شده‌اند." : "قیمت‌ها باید عدد صحیح و نامنفی باشند و حداقل قیمت از حداکثر بیشتر نباشد."}</p>{requestFailed ? <Link className="button" href={hrefFor(search, Number(search.page || 1))}>تلاش دوباره</Link> : <Link className="button" href="/products">بازگشت به فهرست محصولات</Link>}</section> :
      result && <><div className="catalog-result-heading"><strong>{toman(result.total)} محصول</strong><span className="muted">صفحه {toman(result.page)} از {toman(Math.max(result.totalPages,1))}</span></div>
      {result.total === 0 ? <section className="empty-panel"><h2>محصولی پیدا نشد</h2><p className="muted">عبارت جست‌وجو یا فیلترها را تغییر دهید.</p><Link className="button" href="/products">نمایش همه محصولات</Link></section> : result.page > result.totalPages ? <section className="empty-panel"><h2>این صفحه در دسترس نیست</h2><p className="muted">شماره صفحه از تعداد صفحات نتایج بیشتر است.</p><Link className="button" href={hrefFor(search,1)}>رفتن به صفحه اول</Link></section> :
      <div className="public-product-grid catalog-product-grid">{result.products.map((product,index)=><Link
        className={`public-product-card catalog-product-card catalog-product-${index%4+1}`}
        href={`/products/${product.id}`}
        key={product.id}
        style={{ "--product-accent": product.color || DEFAULT_PRODUCT_COLOR } as CSSProperties}
      >
        <div className="catalog-product-image">
          <div className="catalog-product-image-art" aria-hidden="true" />
          {product.images[0] ? <img src={`/api/product-images/${product.images[0].id}`} alt={product.title || "محصول"}/> : <div className="product-placeholder">بدون تصویر</div>}
          <span className="product-index">{String((result.page-1)*result.pageSize+index+1).padStart(2,"0")}</span>
        </div>
        <div className="public-product-copy catalog-product-copy">
          <span className={`status status-${product.status.toLowerCase()}`}>{product.status === "OUT_OF_STOCK" ? "ناموجود" : "موجود"}</span>
          <h2>{product.title}</h2>
          <p className="muted">{translateCategory(product.category?.name)} · فروشنده: {product.owner.name}</p>
          <strong className="catalog-product-price">{product.price === null ? "قیمت اعلام نشده" : `${toman(product.price.toString())} تومان`}</strong>
        </div>
      </Link>)}</div>}
      {result.totalPages > 1 && <nav className="catalog-pagination" aria-label="صفحه‌بندی">{result.page > 1 && <Link href={hrefFor(search,result.page-1)}>صفحه قبل</Link>}<span>صفحه {toman(result.page)} از {toman(result.totalPages)}</span>{result.page < result.totalPages && <Link href={hrefFor(search,result.page+1)}>صفحه بعد</Link>}</nav>}

      </>}
  </main>;
}
