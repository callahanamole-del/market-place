"use client";
import { useState } from "react";

export function DeleteProductButton({ productId }: { productId: string }) {
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  async function remove() {
    if (!confirm("Delete this product? It will disappear from your product list and public pages.")) return;
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/products/${productId}`,{method:"DELETE"});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not delete product.");
      window.location.assign("/account/products");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not delete product."); setBusy(false); }
  }
  return <>{error && <p className="notice error" role="alert">{error}</p>}<button type="button" className="text-button danger" disabled={busy} onClick={remove}>{busy ? "Deleting…" : "Delete product"}</button></>;
}
