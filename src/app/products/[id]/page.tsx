import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicProduct } from "@/server/products/service";
import { getCurrentUser } from "@/server/auth/service";

export default async function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product,user] = await Promise.all([getPublicProduct(id),getCurrentUser()]);
  if (!product) notFound();
  return <main className="account-wrap"><nav className="nav"><Link className="brand" href="/">marketplace</Link><div className="nav-links"><Link href="/products">All products</Link>{user && <Link href="/account/products">My products</Link>}</div></nav>
    <article className="product-detail"><div className="detail-gallery">{product.images.length ? product.images.map((image,index)=><img src={`/api/product-images/${image.id}`} alt={`${product.title} image ${index+1}`} key={image.id}/>) : <div className="product-placeholder">No image</div>}</div>
      <div className="detail-copy"><span className={`status status-${product.status.toLowerCase()}`}>{product.status === "OUT_OF_STOCK" ? "Out of stock" : "Available"}</span><h1>{product.title}</h1><p className="muted">{product.category?.name || "Other"}</p><h2>{Number(product.price).toLocaleString("en-US")} Toman</h2><p>{product.description}</p><div className="seller-card"><span className="muted">Sold by</span><strong>{product.owner.name}</strong><span className="muted">Seller ID: {product.owner.id}</span></div>{product.status === "OUT_OF_STOCK" && <p className="notice">This product is currently unavailable.</p>}</div>
    </article>
  </main>;
}
