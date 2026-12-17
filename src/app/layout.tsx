import type { Metadata } from "next";
import { Nunito_Sans, Rubik } from "next/font/google";
import SiteHeader from "@/components/site-header";
import "./globals.css";

const rubik = Rubik({ variable: "--font-rubik", subsets: ["latin"], weight: ["500", "600", "700"] });
const nunito = Nunito_Sans({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Marketplace | Andi Rasyihan",
  description: "A small Facebook-style marketplace built with React, Next.js and Supabase.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" translate="no" className={`${rubik.variable} ${nunito.variable} h-full antialiased`}>
      <body className="min-h-full bg-slate-50 font-sans text-slate-900">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
