import Link from "next/link";
import { getCurrentUser } from "@/server/auth/service";

export default async function HomePage() {
  const user = await getCurrentUser();
  return <main className="home">
    <nav className="nav"><Link className="brand" href="/">marketplace</Link><div className="nav-links">
      {user ? <><Link href="/account">My account</Link><form action="/api/auth/logout" method="post"><button className="link-button">Sign out</button></form></> : <><Link href="/login">Sign in</Link><Link className="button small" href="/register">Create account</Link></>}
    </div></nav>
    <section className="hero"><span className="eyebrow">A marketplace for everyone</span><h1>Find your next<br/><em>great thing.</em></h1><p>One account to discover, buy, and sell. Your marketplace starts here.</p>
      <div className="hero-actions"><Link className="button" href={user ? "/account" : "/register"}>{user ? "Go to your account" : "Get started"}</Link><Link className="text-link" href="/login">I already have an account →</Link></div>
    </section>
    <footer>Simple, secure buying and selling.</footer>
  </main>;
}
