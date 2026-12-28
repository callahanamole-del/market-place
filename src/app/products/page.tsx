import Link from "next/link";
import { getPublicProducts } from "@/server/products/service";
import { getCurrentUser } from "@/server/auth/service";

export default async function ProductsPage() {
  const [products, user] = await Promise.all([getPublicProducts(), getCurrentUser()]);
  return <main className="account-wrap">
    <nav className="nav"><Link className="brand" href="/">marketplace</Link><div className="nav-links">{user ? <><Link href="/account/products">My products</Link><Link href="/account">Account</Link></> : <><Link href="/login">Sign in</Link><Link href="/register">Create account</Link></>}</div></nav>
    <div className="page-heading"><div><h1>Discover products</h1><p className="muted">Explore items shared by the marketplace community.</p></div>{user && <Link className="button" href="/account/products/new">Sell a product</Link>}</div>
    {products.length === 0 ? <section className="empty-panel"><h2>No published products yet</h2><p className="muted">Be the first to add a product. Every account can sell.</p><Link className="button" href={user ? "/account/products/new" : "/register"}>{user ? "Add a product" : "Create an account"}</Link></section> :
    <div className="public-product-grid">{products.map(product=><Link className="public-product-card" href={`/products/${product.id}`} key={product.id}>
      {product.images[0] ? <img src={`/api/product-images/${product.images[0].id}`} alt={product.title || "Product"}/> : <div className="product-placeholder">No image</div>}
      <div className="public-product-copy"><span className={`status status-${product.status.toLowerCase()}`}>{product.status === "OUT_OF_STOCK" ? "Out of stock" : "Available"}</span><h2>{product.title}</h2><p className="muted">{product.category?.name || "Other"} · by {product.owner.name}</p><strong>{Number(product.price).toLocaleString("en-US")} Toman</strong></div>
    </Link>)}</div>}
  </main>;
}
