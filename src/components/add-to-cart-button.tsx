"use client";
import { useState } from "react";
import Link from "next/link";
export function AddToCartButton({ productId, signedIn, available }: { productId: string; signedIn: boolean; available: boolean }) {
  const [busy,setBusy] = useState(false), [message,setMessage] = useState("");
  async function add() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/cart",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({productId})});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "افزودن به سبد خرید انجام نشد.");
      setMessage("محصول به سبد خرید اضافه شد.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "درخواست ناموفق بود."); }
    finally { setBusy(false); }
  }
  if (!signedIn) return <Link className="button" href="/login">برای افزودن به سبد خرید وارد شوید</Link>;
  return <div className="cart-add-action"><button className="button" type="button" disabled={!available || busy} onClick={add}>{busy ? "در حال افزودن…" : "افزودن به سبد خرید"}</button>{message && <p className="notice" role="status">{message}</p>}<Link className="text-link" href="/cart">مشاهده سبد خرید</Link></div>;
}
