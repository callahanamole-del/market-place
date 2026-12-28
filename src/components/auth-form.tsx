"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
type Mode = "login"|"register"|"forgot"|"reset"|"verify"|"verify-change"|"reactivate";
const copy: Record<Mode,{title:string;subtitle:string;button:string}> = {
 login:{title:"خوش آمدید",subtitle:"برای ورود به بازارچه، وارد حساب خود شوید.",button:"ورود"},
 register:{title:"ایجاد حساب کاربری",subtitle:"با یک حساب کاربری خرید کنید و بفروشید.",button:"ثبت‌نام"},
 forgot:{title:"رمز عبور خود را فراموش کرده‌اید؟",subtitle:"ایمیل خود را وارد کنید تا در صورت وجود حساب، پیوند بازنشانی ارسال شود.",button:"ارسال پیوند بازنشانی"},
 reset:{title:"انتخاب رمز عبور جدید",subtitle:"رمز عبور باید حداقل ۱۰ نویسه و شامل حروف بزرگ، کوچک و عدد باشد.",button:"بازنشانی رمز عبور"},
 verify:{title:"تأیید ایمیل",subtitle:"برای فعال‌سازی ورود، نشانی ایمیل خود را تأیید کنید.",button:"تأیید ایمیل"},
 "verify-change":{title:"تأیید ایمیل جدید",subtitle:"مالکیت نشانی ایمیل جدید خود را تأیید کنید.",button:"تأیید نشانی ایمیل"},
 reactivate:{title:"فعال‌سازی دوباره حساب",subtitle:"دسترسی به حساب بازارچه خود را بازیابی کنید.",button:"فعال‌سازی دوباره حساب"}
};
export function AuthForm({mode,token}:{mode:Mode;token?:string}) {
 const [values,setValues]=useState({name:"",email:"",password:"",confirmرمز عبور:""});
 const [message,setMessage]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 const config=copy[mode];
 async function submit(e:FormEvent){e.preventDefault();setError("");setMessage("");setBusy(true);
  try{
   if(mode==="reset"&&values.password!==values.confirmرمز عبور) throw new Error("رمزهای عبور یکسان نیستند.");
   const action:Record<Mode,string>={login:"login",register:"register",forgot:"forgot-password",reset:"reset-password",verify:"verify-email","verify-change":"verify-email-change",reactivate:"reactivate"};
   const body:Record<string,string>={};
   if(mode==="login")Object.assign(body,{email:values.email,password:values.password});
   if(mode==="register")Object.assign(body,values);
   if(mode==="forgot")body.email=values.email;
   if(mode==="reset")Object.assign(body,{token,password:values.password});
   if(["verify","verify-change","reactivate"].includes(mode))body.token=token||"";
   const response=await fetch("/api/auth/"+action[mode],{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"مشکلی پیش آمد.");
   setMessage(data.message||"انجام شد.");
   if(mode==="login")window.location.assign("/account");
  }catch(err){setError(err instanceof Error?err.message:"مشکلی پیش آمد.");}finally{setBusy(false);}
 }
 return <div className="auth-shell"><aside className="auth-aside"><Link className="brand" href="/">بازارچه</Link><div className="aside-copy"><span className="eyebrow" style={{color:"#65DCD5"}}>Your بازارچه, your way</span><h2>خرید خوب<br/>با یک ارتباط<br/>آسان شروع می‌شود.</h2><p>آنچه نیاز دارید پیدا کنید و محصولات خود را به دیگران معرفی کنید؛ همه با یک حساب امن.</p></div><small>© {new Date().getFullYear()} Marketplace</small></aside>
 <main className="auth-main"><section className="auth-card"><Link className="brand" href="/">بازارچه</Link><div style={{height:38}}/><h1>{config.title}</h1><p className="subheading">{config.subtitle}</p>
 {error&&<div className="notice error" role="alert">{error}</div>}{message&&<div className="notice" role="status">{message}</div>}
 <form onSubmit={submit}>
 {mode==="register"&&<label className="field"><span>نام و نام خانوادگی</span><input autoComplete="name" required minLength={2} maxLength={100} value={values.name} onChange={e=>setValues({...values,name:e.target.value})}/></label>}
 {["login","register","forgot"].includes(mode)&&<label className="field"><span>نشانی ایمیل</span><input type="email" autoComplete="email" required value={values.email} onChange={e=>setValues({...values,email:e.target.value})}/></label>}
 {["login","register","reset"].includes(mode)&&<label className="field"><span>{mode==="login"?"رمز عبور":"رمز عبور"}</span><input type="password" autoComplete={mode==="login"?"current-password":"new-password"} required minLength={mode==="login"?1:10} maxLength={128} value={values.password} onChange={e=>setValues({...values,password:e.target.value})}/></label>}
 {mode==="reset"&&<label className="field"><span>تکرار رمز عبور جدید</span><input type="password" autoComplete="new-password" required value={values.confirmرمز عبور} onChange={e=>setValues({...values,confirmرمز عبور:e.target.value})}/></label>}
 {mode==="verify"||mode==="verify-change"||mode==="reactivate"?<button className="button full" disabled={busy||!token}>{busy?"لطفاً صبر کنید…":config.button}</button>:<button className="button full" disabled={busy}>{busy?"لطفاً صبر کنید…":config.button}</button>}
 </form>
 <div className="form-footer">{mode==="login"?<>تازه به بازارچه آمده‌اید؟ <Link href="/register">ایجاد حساب کاربری</Link><p><Link href="/forgot-password">فراموشی رمز عبور</Link></p></>:mode==="register"?<>قبلاً ثبت‌نام کرده‌اید؟ <Link href="/login">Sign in</Link></>:<Link href="/login">بازگشت به ورود</Link>}</div>
 </section></main></div>;
}
