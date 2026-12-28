import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "بازارچه | خرید و فروش",
  description: "بازارچه‌ای برای خرید و فروش آسان و مطمئن."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}
