"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type CartLine = {
  id: string; productId: string; quantity: number; lineTotal: string | null; priceChanged: boolean; available: boolean; availabilityMessage: string | null;
  product: null | { id: string; title: string; price: string | null; stock: number; status: string; categoryName: string | null; ownerName: string; imageId: string | null };
};
type CartData = { items: CartLine[]; subtotal: string | null; total: string | null; currency: string; isEstimate: boolean; canCheckout: boolean };
const money = (value: string | number) => new Intl.NumberFormat("fa-IR").format(Number(value));
export function CartView() {
  const [cart,setCart] = useState<CartData | null>(null);
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState("");
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const [checkoutMessage,setCheckoutMessage] = useState("");
  const refresh = useCallback(async () => {
    const response = await fetch("/api/cart",{cache:"no-store"});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "دریافت سبد خرید ناموفق بود.");
    setCart(data);
  },[]);
  useEffect(() => { refresh().catch(e=>setError(e instanceof Error?e.message:"خطا در دریافت سبد خرید.")).finally(()=>setLoading(false)); },[refresh]);
  async function mutate(key: string, method: "PATCH"|"DELETE", body: object) {
    setBusy(key); setError(""); setNotice(""); setCheckoutMessage("");
    try {
      const response=await fetch("/api/cart",{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error || "تغییر سبد خرید انجام نشد.");
      await refresh(); setNotice(method==="DELETE"?"محصول از سبد خرید حذف شد.":"تعداد محصول به‌روزرسانی شد.");
    } catch(e) { setError(e instanceof Error?e.message:"درخواست ناموفق بود."); }
    finally { setBusy(""); }
  }
  async function validateCheckout() {
    setBusy("checkout"); setError(""); setCheckoutMessage("");
    try {
      const response=await fetch("/api/cart/validate",{method:"POST"});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error || "سبد خرید نیاز به بررسی دارد.");
      setCheckoutMessage("سبد خرید معتبر است. مرحله ثبت سفارش در نسخه بعدی پیاده‌سازی می‌شود.");
    } catch(e) { setError(e instanceof Error?e.message:"اعتبارسنجی ناموفق بود."); await refresh().catch(()=>{}); }
    finally { setBusy(""); }
  }
  if(loading) return <section className="empty-panel">در حال بارگذاری سبد خرید…</section>;
  if(!cart) return <section className="empty-panel"><h2>سبد خرید در دسترس نیست</h2><p className="notice">{error}</p><button className="button" onClick={()=>{setLoading(true);setError("");refresh().catch(e=>setError(String(e))).finally(()=>setLoading(false));}}>تلاش دوباره</button></section>;
  return <div className="cart-layout">
    <section className="cart-lines">
      {cart.items.length===0 ? <div className="empty-panel"><h2>سبد خرید شما خالی است</h2><p className="muted">محصولات موردنظر خود را به سبد خرید اضافه کنید.</p><Link className="button" href="/products">مشاهده محصولات</Link></div> :
      cart.items.map(line=><article className={`cart-line ${line.available?"":"cart-line-unavailable"}`} key={line.id}>
        {line.product?.imageId ? <img src={`/api/product-images/${line.product.imageId}`} alt={line.product.title}/> : <div className="product-placeholder cart-line-image">بدون تصویر</div>}
        <div className="cart-line-info">
          <h2>{line.product?.title || "محصول در دسترس نیست"}</h2>
          {line.product && <><p className="muted">{line.product.categoryName || "سایر"} · فروشنده: {line.product.ownerName}</p><p>قیمت واحد: {line.product.price===null?"نامشخص":`${money(line.product.price)} تومان`}</p><strong>جمع ردیف: {line.product.price===null?"نامشخص":`${line.lineTotal===null?"نامشخص":money(line.lineTotal)} تومان`}</strong></>}
          {line.priceChanged && <p className="notice">قیمت این محصول تغییر کرده است؛ قیمت جدید در مجموع لحاظ شده است.</p>}{!line.available && <p className="notice">{line.availabilityMessage || "این محصول قابل خرید نیست."}</p>}
          <div className="cart-line-actions">
            <div className="quantity-control"><span>تعداد: {money(line.quantity)}</span><button type="button" aria-label="افزایش تعداد" disabled={line.product?.status !== "ACTIVE" || busy===line.productId || line.quantity >= (line.product?.stock || 0)} onClick={()=>mutate(line.productId,"PATCH",{productId:line.productId,quantity:line.quantity+1})}>+</button><button type="button" aria-label="کاهش تعداد" disabled={line.product?.status !== "ACTIVE" || busy===line.productId || line.quantity<=1} onClick={()=>mutate(line.productId,"PATCH",{productId:line.productId,quantity:line.quantity-1})}>−</button></div>
            <button className="text-button danger" disabled={busy===line.productId} onClick={()=>mutate(line.productId,"DELETE",{productId:line.productId})}>{busy===line.productId?"در حال انجام…":"حذف از سبد"}</button>
          </div>
        </div>
      </article>)}
    </section>
    <aside className="cart-summary"><h2>خلاصه سبد خرید</h2><div className="cart-summary-row"><span>جمع جزء</span><strong>{cart.subtotal===null?"نامشخص":`${money(cart.subtotal)} تومان`}</strong></div><div className="cart-summary-row"><span>هزینه ارسال، مالیات و تخفیف</span><span>هنوز محاسبه نشده</span></div><div className="cart-summary-row cart-total"><span>مجموع تخمینی</span><strong>{cart.total===null?"نامشخص":`${money(cart.total)} تومان`}</strong></div><p className="muted">هزینه نهایی پس از مشخص شدن اطلاعات ارسال و قوانین هزینه‌ها محاسبه می‌شود.</p>
      {error && <p className="notice error" role="alert">{error}</p>}{notice && <p className="notice" role="status">{notice}</p>}{checkoutMessage && <p className="notice" role="status">{checkoutMessage}</p>}
      <button className="button cart-checkout" disabled={!cart.canCheckout||busy==="checkout"} onClick={validateCheckout}>{busy==="checkout"?"در حال بررسی…":"بررسی موجودی برای ادامه"}</button>
      {!cart.canCheckout && cart.items.length>0 && <p className="muted">برای ادامه، محصولات ناموجود یا تعدادهای بیش از موجودی را اصلاح یا حذف کنید.</p>}
      <Link className="text-link" href="/products">ادامه خرید</Link>
    </aside>
  </div>;
}
