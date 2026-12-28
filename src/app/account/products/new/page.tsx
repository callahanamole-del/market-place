import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/service";
import { listCategories } from "@/server/products/service";
import { ProductForm } from "@/components/product-form";

export default async function NewProductPage() {
  if (!await getCurrentUser()) redirect("/login");
  const categories = await listCategories();
  return <main className="account-wrap"><nav className="nav"><Link className="brand" href="/">بازارچه</Link><Link href="/account/products">محصولات من</Link></nav><h1 className="page-title">ثبت محصول جدید</h1><p className="muted">تمام کاربران ثبت‌نام‌شده می‌توانند در بازارچه فروشنده باشند.</p><section className="account-panel"><ProductForm categories={categories}/></section></main>;
}
