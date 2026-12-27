import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/service";
import { listCategories } from "@/server/products/service";
import { ProductForm } from "@/components/product-form";

export default async function NewProductPage() {
  if (!await getCurrentUser()) redirect("/login");
  const categories = await listCategories();
  return <main className="account-wrap"><nav className="nav"><Link className="brand" href="/">marketplace</Link><Link href="/account/products">My products</Link></nav><h1 className="page-title">Add a product</h1><p className="muted">Every registered account can sell on the marketplace.</p><section className="account-panel"><ProductForm categories={categories}/></section></main>;
}
