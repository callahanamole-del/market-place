"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
type Mode = "login"|"register"|"forgot"|"reset"|"verify"|"verify-change"|"reactivate";
const copy: Record<Mode,{title:string;subtitle:string;button:string}> = {
 login:{title:"Welcome back",subtitle:"Sign in to continue to your marketplace.",button:"Sign in"},
 register:{title:"Create your account",subtitle:"One account lets you buy and sell.",button:"Create account"},
 forgot:{title:"Forgot your password?",subtitle:"Enter your email and we'll send a reset link if an account exists.",button:"Send reset link"},
 reset:{title:"Choose a new password",subtitle:"Use at least 10 characters with uppercase, lowercase, and a number.",button:"Reset password"},
 verify:{title:"Verify your email",subtitle:"Confirm your email address to activate sign-in.",button:"Verify email"},
 "verify-change":{title:"Confirm your new email",subtitle:"Confirm ownership of your new email address.",button:"Confirm email"},
 reactivate:{title:"Reactivate your account",subtitle:"Restore access to your existing marketplace account.",button:"Reactivate account"}
};
export function AuthForm({mode,token}:{mode:Mode;token?:string}) {
 const [values,setValues]=useState({name:"",email:"",password:"",confirmPassword:""});
 const [message,setMessage]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 const config=copy[mode];
 async function submit(e:FormEvent){e.preventDefault();setError("");setMessage("");setBusy(true);
  try{
   if(mode==="reset"&&values.password!==values.confirmPassword) throw new Error("Passwords do not match.");
   const action:Record<Mode,string>={login:"login",register:"register",forgot:"forgot-password",reset:"reset-password",verify:"verify-email","verify-change":"verify-email-change",reactivate:"reactivate"};
   const body:Record<string,string>={};
   if(mode==="login")Object.assign(body,{email:values.email,password:values.password});
   if(mode==="register")Object.assign(body,values);
   if(mode==="forgot")body.email=values.email;
   if(mode==="reset")Object.assign(body,{token,password:values.password});
   if(["verify","verify-change","reactivate"].includes(mode))body.token=token||"";
   const response=await fetch("/api/auth/"+action[mode],{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"Something went wrong.");
   setMessage(data.message||"Done.");
   if(mode==="login")window.location.assign("/account");
  }catch(err){setError(err instanceof Error?err.message:"Something went wrong.");}finally{setBusy(false);}
 }
 return <div className="auth-shell"><aside className="auth-aside"><Link className="brand" href="/">marketplace</Link><div className="aside-copy"><span className="eyebrow" style={{color:"#65DCD5"}}>Your marketplace, your way</span><h2>Good things<br/>start with<br/>a connection.</h2><p>Discover what you need. Share what you make. All with one secure account.</p></div><small>© {new Date().getFullYear()} Marketplace</small></aside>
 <main className="auth-main"><section className="auth-card"><Link className="brand" href="/">marketplace</Link><div style={{height:38}}/><h1>{config.title}</h1><p className="subheading">{config.subtitle}</p>
 {error&&<div className="notice error" role="alert">{error}</div>}{message&&<div className="notice" role="status">{message}</div>}
 <form onSubmit={submit}>
 {mode==="register"&&<label className="field"><span>Full name</span><input autoComplete="name" required minLength={2} maxLength={100} value={values.name} onChange={e=>setValues({...values,name:e.target.value})}/></label>}
 {["login","register","forgot"].includes(mode)&&<label className="field"><span>Email address</span><input type="email" autoComplete="email" required value={values.email} onChange={e=>setValues({...values,email:e.target.value})}/></label>}
 {["login","register","reset"].includes(mode)&&<label className="field"><span>{mode==="login"?"Password":"Password"}</span><input type="password" autoComplete={mode==="login"?"current-password":"new-password"} required minLength={mode==="login"?1:10} maxLength={128} value={values.password} onChange={e=>setValues({...values,password:e.target.value})}/></label>}
 {mode==="reset"&&<label className="field"><span>Confirm new password</span><input type="password" autoComplete="new-password" required value={values.confirmPassword} onChange={e=>setValues({...values,confirmPassword:e.target.value})}/></label>}
 {mode==="verify"||mode==="verify-change"||mode==="reactivate"?<button className="button full" disabled={busy||!token}>{busy?"Please wait…":config.button}</button>:<button className="button full" disabled={busy}>{busy?"Please wait…":config.button}</button>}
 </form>
 <div className="form-footer">{mode==="login"?<>New here? <Link href="/register">Create an account</Link><p><Link href="/forgot-password">Forgot password?</Link></p></>:mode==="register"?<>Already registered? <Link href="/login">Sign in</Link></>:<Link href="/login">Back to sign in</Link>}</div>
 </section></main></div>;
}
