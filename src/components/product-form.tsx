"use client";
import { FormEvent, useState } from "react";
import { translateCategory } from "@/lib/fa";
import { DEFAULT_PRODUCT_COLOR, PRODUCT_COLOR_OPTIONS } from "@/lib/product-colors";

type Category = { id: string; name: string };
type Image = { id: string; position: number };
type ProductDraft = { id: string; title: string | null; description: string | null; categoryId: string | null; price: string | null; stock: number; status: string; color?: string; images: Image[] };
type Props = { categories: Category[]; product?: ProductDraft };

export function ProductForm({ categories, product }: Props) {
  const [title, setTitle] = useState(product?.title ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");
  const [price, setPrice] = useState(product?.price ?? "");
  const [stock, setStock] = useState(String(product?.stock ?? 0));
  const [status, setStatus] = useState(product?.status ?? "DRAFT");
  const [color, setColor] = useState(product?.color ?? DEFAULT_PRODUCT_COLOR);
  const [images, setImages] = useState(product?.images ?? []);
  const [files, setFiles] = useState<FileList | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function api(url: string, method: string, body?: BodyInit, json = true) {
    const response = await fetch(url, { method, ...(body ? { body } : {}), ...(json ? { headers: { "Content-Type": "application/json" } } : {}) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "درخواست ناموفق بود.");
    return data;
  }

  async function save(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const payload = { title, description, categoryId: categoryId || null, price: price || null, stock: Number(stock), status, color };
      const saved = product
        ? await api(`/api/products/${product.id}`, "PATCH", JSON.stringify(payload))
        : await api("/api/products", "POST", JSON.stringify(payload));
      if (files?.length) {
        const form = new FormData();
        Array.from(files).forEach(file => form.append("images", file));
        await api(`/api/products/${saved.id}/images`, "POST", form, false);
      }
      setMessage("محصول با موفقیت ذخیره شد.");
      window.location.assign("/account/products");
    } catch (e) { setError(e instanceof Error ? e.message : "ذخیره محصول انجام نشد."); }
    finally { setBusy(false); }
  }

  async function removeImage(imageId: string) {
    if (!product) return;
    try {
      await api(`/api/products/${product.id}/images/${imageId}`, "DELETE", undefined, false);
      setImages(current => current.filter(image => image.id !== imageId));
    } catch (e) { setError(e instanceof Error ? e.message : "حذف تصویر انجام نشد."); }
  }

  async function moveImage(index: number, direction: -1 | 1) {
    if (!product) return;
    const next = [...images];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setImages(next);
    try { await api(`/api/products/${product.id}/images`, "PATCH", JSON.stringify({ imageIds: next.map(image => image.id) })); }
    catch (e) { setError(e instanceof Error ? e.message : "تغییر ترتیب تصاویر انجام نشد."); setImages(images); }
  }

  return <form className="product-form" onSubmit={save}>
    {error && <div className="notice error" role="alert">{error}</div>}
    {message && <div className="notice" role="status">{message}</div>}
    <label className="field"><span>عنوان محصول</span><input required={status !== "DRAFT"} maxLength={120} value={title} onChange={e => setTitle(e.target.value)} placeholder="چه محصولی برای فروش دارید؟"/></label>
    <label className="field"><span>توضیحات</span><textarea required={status !== "DRAFT"} maxLength={5000} rows={6} value={description} onChange={e => setDescription(e.target.value)} placeholder="محصول، وضعیت و ویژگی‌های مهم آن را توضیح دهید."/></label>
    <fieldset className="field product-color-field">
      <legend>رنگ پس‌زمینه کارت محصول</legend>
      <p className="muted">یکی از رنگ‌های هماهنگ با هویت بصری بازارچه را انتخاب کنید.</p>
      <div className="product-color-options">
        {PRODUCT_COLOR_OPTIONS.map(option => <label className="product-color-option" key={option.value} title={option.label}>
          <input type="radio" name="productColor" value={option.value} checked={color === option.value} onChange={() => setColor(option.value)} />
          <span className="product-color-swatch" style={{ backgroundColor: option.value }} />
          <span className="product-color-label">{option.label}</span>
        </label>)}
      </div>
    </fieldset>
    <div className="account-grid">
      <label className="field"><span>دسته‌بندی</span><select required={status !== "DRAFT"} value={categoryId} onChange={e => setCategoryId(e.target.value)}><option value="">انتخاب دسته‌بندی</option>{categories.map(category => <option key={category.id} value={category.id}>{translateCategory(category.name)}</option>)}</select></label>
      <label className="field"><span>قیمت (تومان)</span><input type="number" min="0" step="1" max="99999999999999" value={price} onChange={e => setPrice(e.target.value)} placeholder="مثلاً ۲۵۰۰۰۰" required={status !== "DRAFT"}/></label>
      <label className="field"><span>موجودی</span><input type="number" min="0" step="1" max="2000000000" required value={stock} onChange={e => setStock(e.target.value)}/></label>
      <label className="field"><span>وضعیت انتشار</span><select value={status} onChange={e => setStatus(e.target.value)}><option value="DRAFT">ذخیره پیش‌نویس</option><option value="ACTIVE">انتشار محصول</option><option value="INACTIVE">غیرفعال</option></select></label>
    </div>
    <div className="field"><span>تصاویر محصول (حداکثر ۵ تصویر، JPG/PNG/WebP، هرکدام تا ۵ مگابایت)</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e => setFiles(e.target.files)}/></div>
    {product && images.length > 0 && <div className="image-manager"><strong>تصاویر فعلی (تصویر اول، تصویر اصلی محصول است)</strong><div className="image-row">{images.map((image,index)=><div className="managed-image" key={image.id}><img src={`/api/product-images/${image.id}`} alt={`تصویر محصول شماره ${index+1}`}/><div><button type="button" className="text-button" disabled={index===0} onClick={()=>moveImage(index,-1)}>←</button><button type="button" className="text-button" disabled={index===images.length-1} onClick={()=>moveImage(index,1)}>→</button><button type="button" className="text-button danger" onClick={()=>removeImage(image.id)}>حذف</button></div></div>)}</div></div>}
    <p className="muted">پیش‌نویس می‌تواند ناقص باشد. برای انتشار، عنوان، توضیحات، دسته‌بندی، قیمت و موجودی لازم است. افزودن تصویر اختیاری است.</p>
    <button className="button" disabled={busy}>{busy ? "در حال ذخیره…" : product ? "ذخیره تغییرات" : "ثبت محصول"}</button>
    <a className="text-link cancel-link" href="/account/products">انصراف</a>
  </form>;
}
