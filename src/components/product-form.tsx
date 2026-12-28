"use client";
import { FormEvent, useState } from "react";

type Category = { id: string; name: string };
type Image = { id: string; position: number };
type ProductDraft = { id: string; title: string | null; description: string | null; categoryId: string | null; price: string | null; stock: number; status: string; images: Image[] };
type Props = { categories: Category[]; product?: ProductDraft };

export function ProductForm({ categories, product }: Props) {
  const [title, setTitle] = useState(product?.title ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");
  const [price, setPrice] = useState(product?.price ?? "");
  const [stock, setStock] = useState(String(product?.stock ?? 0));
  const [status, setStatus] = useState(product?.status ?? "DRAFT");
  const [images, setImages] = useState(product?.images ?? []);
  const [files, setFiles] = useState<FileList | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function api(url: string, method: string, body?: BodyInit, json = true) {
    const response = await fetch(url, { method, ...(body ? { body } : {}), ...(json ? { headers: { "Content-Type": "application/json" } } : {}) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Request failed.");
    return data;
  }

  async function save(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const payload = { title, description, categoryId: categoryId || null, price: price || null, stock: Number(stock), status };
      const saved = product
        ? await api(`/api/products/${product.id}`, "PATCH", JSON.stringify(payload))
        : await api("/api/products", "POST", JSON.stringify(payload));
      if (files?.length) {
        const form = new FormData();
        Array.from(files).forEach(file => form.append("images", file));
        await api(`/api/products/${saved.id}/images`, "POST", form, false);
      }
      setMessage("Product saved successfully.");
      window.location.assign("/account/products");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save product."); }
    finally { setBusy(false); }
  }

  async function removeImage(imageId: string) {
    if (!product) return;
    try {
      await api(`/api/products/${product.id}/images/${imageId}`, "DELETE", undefined, false);
      setImages(current => current.filter(image => image.id !== imageId));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not remove image."); }
  }

  async function moveImage(index: number, direction: -1 | 1) {
    if (!product) return;
    const next = [...images];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setImages(next);
    try { await api(`/api/products/${product.id}/images`, "PATCH", JSON.stringify({ imageIds: next.map(image => image.id) })); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not reorder images."); setImages(images); }
  }

  return <form className="product-form" onSubmit={save}>
    {error && <div className="notice error" role="alert">{error}</div>}
    {message && <div className="notice" role="status">{message}</div>}
    <label className="field"><span>Product title</span><input required={status !== "DRAFT"} maxLength={120} value={title} onChange={e => setTitle(e.target.value)} placeholder="What are you selling?"/></label>
    <label className="field"><span>Description</span><textarea required={status !== "DRAFT"} maxLength={5000} rows={6} value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the product, its condition, and important details."/></label>
    <div className="account-grid">
      <label className="field"><span>Category</span><select required={status !== "DRAFT"} value={categoryId} onChange={e => setCategoryId(e.target.value)}><option value="">Choose a category</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
      <label className="field"><span>Price (Toman)</span><input type="number" min="0" step="1" max="99999999999999" value={price} onChange={e => setPrice(e.target.value)} placeholder="e.g. 250000" required={status !== "DRAFT"}/></label>
      <label className="field"><span>Available stock</span><input type="number" min="0" step="1" max="2000000000" required value={stock} onChange={e => setStock(e.target.value)}/></label>
      <label className="field"><span>Publication</span><select value={status} onChange={e => setStatus(e.target.value)}><option value="DRAFT">Save as draft</option><option value="ACTIVE">Publish product</option><option value="INACTIVE">Inactive</option></select></label>
    </div>
    <div className="field"><span>Product images (up to 5 total, JPG/PNG/WebP, 5 MB each)</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e => setFiles(e.target.files)}/></div>
    {product && images.length > 0 && <div className="image-manager"><strong>Current images (first image is the thumbnail)</strong><div className="image-row">{images.map((image,index)=><div className="managed-image" key={image.id}><img src={`/api/product-images/${image.id}`} alt={`Product image ${index+1}`}/><div><button type="button" className="text-button" disabled={index===0} onClick={()=>moveImage(index,-1)}>←</button><button type="button" className="text-button" disabled={index===images.length-1} onClick={()=>moveImage(index,1)}>→</button><button type="button" className="text-button danger" onClick={()=>removeImage(image.id)}>Remove</button></div></div>)}</div></div>}
    <p className="muted">Drafts can be incomplete. Publishing requires a title, description, category, price, and stock value. Images are optional.</p>
    <button className="button" disabled={busy}>{busy ? "Saving…" : product ? "Save changes" : "Create product"}</button>
    <a className="text-link cancel-link" href="/account/products">Cancel</a>
  </form>;
}
