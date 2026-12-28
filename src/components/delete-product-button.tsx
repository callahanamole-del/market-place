"use client";
import { useState } from "react";

export function DeleteProductButton({ productId }: { productId: string }) {
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  async function remove() {
    if (!confirm("آیا از حذف این محصول مطمئن هستید؟ محصول از فهرست شما و صفحات عمومی حذف می‌شود.")) return;
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/products/${productId}`,{method:"DELETE"});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "حذف محصول انجام نشد.");
      window.location.assign("/account/products");
    } catch (e) { setError(e instanceof Error ? e.message : "حذف محصول انجام نشد."); setBusy(false); }
  }
  return <>{error && <p className="notice error" role="alert">{error}</p>}<button type="button" className="text-button danger" disabled={busy} onClick={remove}>{busy ? "در حال حذف…" : "حذف محصول"}</button></>;
}
