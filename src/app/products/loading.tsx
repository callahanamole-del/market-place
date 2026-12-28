export default function ProductsLoading() {
  return <main className="account-wrap" aria-busy="true"><div className="page-heading"><div><h1>محصولات</h1><p className="muted">در حال بارگذاری فهرست محصولات…</p></div></div><div className="catalog-filters"><div className="catalog-loading-block"/><div className="catalog-loading-block"/><div className="catalog-loading-block"/></div><div className="public-product-grid">{Array.from({length:6},(_,i)=><div className="catalog-skeleton" key={i}><div/><span/><span/></div>)}</div></main>;
}
