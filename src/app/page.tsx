import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import bannerOne from "../../data/banners/001.jpg";
import bannerThree from "../../data/banners/003.jpg";
import bannerFour from "../../data/banners/004.jpg";
import bannerTwo from "../../data/banners/002.png";
import bannerFive from "../../data/banners/005.jpg";
import bannerSix from "../../data/banners/006.jpg";
import bannerSeven from "../../data/banners/007.jpg";
import bannerEight from "../../data/banners/008.jpg";
import bannerNine from "../../data/banners/009.jpg";
import { getCurrentUser } from "@/server/auth/service";
import { getPublicProducts } from "@/server/products/service";
import campaignBanners from "@/app/banners";

const toman = (value: number) => new Intl.NumberFormat("fa-IR").format(value);
const heroBanners = [bannerOne, bannerThree, bannerFour];
// const campaignBanners = [bannerTwo, bannerFive, bannerSix, bannerSeven, bannerEight, bannerNine, bannerOne, bannerThree, bannerFour];
campaignBanners.sort((a, b) => a.index - b.index); // Sort campaign banners by index
export default async function HomePage() {
  const [user, products] = await Promise.all([getCurrentUser(), getPublicProducts()]);
  return <main className="home">
    <div className="announcement"><span>بازارچه‌ای برای انتخاب‌های بهتر</span><span>خرید و فروش با یک حساب کاربری</span></div>
    <nav className="nav" aria-label="ناوبری اصلی">
      <Link className="brand" href="/">بازارچه<span className="brand-mark">.</span></Link>
      <div className="nav-links">
        <Link href="/products">کشف محصولات</Link><Link href="/cart">سبد خرید</Link>
        {user ? <><Link href="/account/products">محصولات من</Link><Link href="/account">حساب کاربری</Link><form action="/api/auth/logout" method="post"><button className="link-button">خروج</button></form></> : <><Link href="/login">ورود</Link><Link className="button small" href="/register">عضویت در بازارچه</Link></>}
      </div>
    </nav>
    <section className="hero hero-editorial">
      <div className="hero-copy">
        <span className="eyebrow"><span className="eyebrow-line"/>بازارچه‌ای برای زندگی امروز</span>
        <h1>انتخاب‌های خوب،<br/><em>از همین‌جا</em> آغاز می‌شوند.</h1>
        <p>چیزهایی را پیدا کنید که ارزش ماندن دارند؛ یا آنچه دیگر به کارتان نمی‌آید، به انتخاب بعدی کسی تبدیل کنید.</p>
        <div className="hero-actions"><Link className="button" href="/products">کشف محصولات <span aria-hidden="true">←</span></Link><Link className="text-link" href={user ? "/account/products/new" : "/register"}>{user ? "محصولی برای فروش دارید؟" : "به جمع فروشندگان بپیوندید"}</Link></div>
        <div className="hero-footnote"><span>01 / انتخاب آگاهانه</span><span>خرید و فروش، ساده‌تر از همیشه</span></div>
      </div>
      <div className="hero-art" aria-label="ویترین بنرهای بازارچه">
        <div className="hero-art-index">MARKETPLACE / 2026</div>
        <div className="hero-art-collage">
          {heroBanners.map((banner, index) => <div className={`hero-banner hero-banner-${index + 1}`} key={index}>
            <Image src={banner} alt={`بنر منتخب شماره ${index + 1} بازارچه`} fill sizes="(max-width: 700px) 80vw, 42vw" priority={index === 0}/>
          </div>)}
        </div>
        <div className="hero-art-caption"><span>از میان بنرهای بازارچه</span><span>ویترین انتخاب‌های تازه</span></div>
        <span className="hero-art-seal">B<br/>M</span>
      </div>
      <div className="hero-side-note">A PLACE FOR GOOD FINDS — EST. 2026</div>
    </section>
    <section className="editorial-intro"><span className="eyebrow">فلسفه بازارچه</span><p>هر کالا داستانی دارد؛ <strong>مهم این است که داستان بعدی‌اش کجا نوشته شود.</strong></p><Link className="text-link" href="/products">از میان انتخاب‌ها ببینید ←</Link></section>
    <section className="campaign-showcase" aria-labelledby="campaign-showcase-title">
      <div className="campaign-showcase-heading">
        <div><span className="eyebrow">روایت تصویری بازارچه</span><h2 id="campaign-showcase-title">برای دیدن،<br/><em>بیشتر ورق بزنید.</em></h2></div>
        <p>ویترین را پایین‌تر دنبال کنید؛ مجموعه‌ای از قاب‌های تازه برای کشف حال‌وهوای بازارچه.</p>
      </div>
      <div className="campaign-scroll-gallery">
        {campaignBanners.map((banner) => <figure
          className="campaign-frame"
          key={banner.index}
          style={{
            "--banner-width": banner.width,
            "--banner-height": banner.height,
            "--banner-tablet-width": banner.tabletWidth,
            "--banner-tablet-height": banner.tabletHeight,
            "--banner-mobile-width": banner.mobileWidth,
            "--banner-mobile-height": banner.mobileHeight,
            "--banner-small-mobile-width": banner.smallMobileWidth,
            "--banner-small-mobile-height": banner.smallMobileHeight,
          } as import("react").CSSProperties}
        >
          <div className="campaign-frame-image"><Image src={banner.img} alt={`تصویر کمپین بازارچه شماره ${banner.index}`} fill sizes={banner.sizes} /></div>
          <figcaption><span>۰{banner.index} / ویترین بازارچه</span><span>نگاهی تازه، انتخابی تازه</span></figcaption>
        </figure>)}
      </div>
      <div className="campaign-scroll-note"><span>ادامه بدهید</span><span aria-hidden="true">↓</span></div>
    </section>
    {products.length > 0 && <section className="home-featured">
      <div className="section-heading-editorial"><div><span className="eyebrow">تازه واردها</span><h2>چیزهای تازه،<br/>برای نگاه دوباره.</h2></div><Link className="text-link" href="/products">مشاهده همه محصولات <span aria-hidden="true">←</span></Link></div>
      <div className="public-product-grid catalog-product-grid home-product-grid">{products.slice(0,3).map((product,index)=><Link
        className={`public-product-card catalog-product-card catalog-product-${index+1} home-product-card home-product-${index+1}`}
        href={`/products/${product.id}`}
        key={product.id}
        style={{ "--product-accent": product.color || "#8B6F47" } as CSSProperties}
      >
        <div className="catalog-product-image">
          <div className="catalog-product-image-art" aria-hidden="true" />
          {product.images[0] ? <img src={`/api/product-images/${product.images[0].id}`} alt={product.title || "محصول"}/> : <div className="product-placeholder">بدون تصویر</div>}
          <span className="product-index">{String(index+1).padStart(2,"0")}</span>
        </div>
        <div className="public-product-copy catalog-product-copy home-product-copy">
          <div className="product-card-meta"><span>انتخاب بازارچه</span><span>↗</span></div>
          <h2>{product.title}</h2>
          <p className="muted">{product.owner.name}</p>
          <strong className="catalog-product-price">{product.price === null ? "قیمت اعلام نشده" : `${toman(Number(product.price))} تومان`}</strong>
        </div>
      </Link>)}</div>
    </section>}
    <section className="seller-invite"><div><span className="eyebrow">فروش، به سادگی یک انتخاب</span><h2>چیزی برای عرضه دارید؟</h2><p>با همان حساب کاربری خود محصولتان را معرفی کنید و آن را به دست صاحب بعدی‌اش برسانید.</p></div><Link className="button button-light" href={user ? "/account/products/new" : "/register"}>{user ? "ثبت محصول جدید" : "ساخت حساب کاربری"} <span aria-hidden="true">←</span></Link></section>
    <footer className="site-footer"><Link className="brand" href="/">بازارچه<span className="brand-mark">.</span></Link><span>خرید و فروش آسان، امن و آگاهانه.</span><span>© {new Date().getFullYear()} بازارچه</span></footer>
  </main>;
}
