import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/service";
import { CartView } from "@/components/cart-view";
export default async function CartPage() {
  const user=await getCurrentUser();
  if(!user) redirect("/login");
  return <main className="account-wrap"><nav className="nav"><Link className="brand" href="/">بازارچه</Link><div className="nav-links"><Link href="/products">محصولات</Link><Link href="/account">حساب کاربری</Link></div></nav><div className="page-heading"><div><h1>سبد خرید</h1><p className="muted">محصولات انتخاب‌شده و وضعیت موجودی آن‌ها را بررسی کنید.</p></div></div><CartView/></main>;
}
