import Link from "next/link";
import { redirect } from "next/navigation";
import { listMyProducts } from "@/server/products/service";
import { getCurrentUser } from "@/server/auth/service";

const labels: Record<string,string> = { DRAFT: "Draft", ACTIVE: "Active", INACTIVE: "Inactive", OUT_OF_STOCK: "Out of stock" };

export default async function MyProductsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const products = await listMyProducts();
  return <main className="account-wrap">
    <nav className="nav"><Link className="brand" href="/">marketplace</Link><Link href="/account">My account</Link></nav>
    <div className="page-heading"><div><h1>My products</h1><p className="muted">Manage products published from your account.</p></div><Link className="button" href="/account/products/new">Add a product</Link></div>
    {products.length === 0 ? <section className="empty-panel"><h2>Start selling</h2><p className="muted">You do not have any products yet. Every account can add products—no seller registration required.</p><Link className="button" href="/account/products/new">Add your first product</Link></section> :
      <div className="seller-products">{products.map(product=><article className="seller-product" key={product.id}>
        {product.images[0] ? <img src={`/api/product-images/${product.images[0].id}`} alt=""/> : <div className="product-placeholder">No image</div>}
        <div className="seller-product-info"><span className={`status status-${product.status.toLowerCase()}`}>{labels[product.status]}</span><h2>{product.title || "Untitled draft"}</h2><p className="muted">{product.category?.name || "No category"} · Stock: {product.stock}</p><strong>{product.price === null ? "No price" : `${Number(product.price).toLocaleString("en-US")} Toman`}</strong></div>
        <div className="seller-product-actions"><Link className="button button-secondary" href={`/account/products/${product.id}/edit`}>Manage</Link><Link className="text-link" href={`/products/${product.id}`}>View public page</Link></div>
      </article>)}</div>}
  </main>;
}
