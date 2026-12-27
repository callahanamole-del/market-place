import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
export default function Page(){return <><AuthForm mode="login"/><div style={{position:"fixed",bottom:18,left:0,right:0,textAlign:"center",fontSize:13}}><Link className="inline-link" href="/resend-verification">Resend verification email</Link></div></>}
