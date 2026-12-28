import Link from "next/link";
import { getCurrentUser } from "@/server/auth/service";
import { getPublicProducts } from "@/server/products/service";

export default async function HomePage() {
  const [user, products] = await Promise.all([getCurrentUser(), getPublicProducts()]);
  return <main className="home">
    <nav className="nav"><Link className="brand" href="/">marketplace</Link><div className="nav-links">
      <Link href="/products">Browse products</Link>
      {user ? <><Link href="/account/products">My products</Link><Link href="/account">My account</Link><form action="/api/auth/logout" method="post"><button className="link-button">Sign out</button></form></> : <><Link href="/login">Sign in</Link><Link className="button small" href="/register">Create account</Link></>}
    </div></nav>
    <section className="hero"><span className="eyebrow">A marketplace for everyone</span><h1>Find your next<br/><em>great thing.</em></h1><p>One account to discover, buy, and sell. List your own products with no separate seller registration.</p>
      <div className="hero-actions"><Link className="button" href={user ? "/account/products/new" : "/register"}>{user ? "Add a product" : "Get started"}</Link><Link className="text-link" href="/products">Explore products →</Link></div>
    </section>
    {products.length > 0 && <section className="home-featured"><div className="page-heading"><h2>Recently published</h2><Link className="text-link" href="/products">View all →</Link></div><div className="public-product-grid">{products.slice(0,3).map(product=><Link className="public-product-card" href={`/products/${product.id}`} key={product.id}>{product.images[0]?<img src={`/api/product-images/${product.images[0].id}`} alt={product.title||"Product"}/>:<div className="product-placeholder">No image</div>}<div className="public-product-copy"><h3>{product.title}</h3><p className="muted">{product.owner.name}</p><strong>{Number(product.price).toLocaleString("en-US")} Toman</strong></div></Link>)}</div></section>}
    <footer>Simple, secure buying and selling.</footer>
  </main>;
}
