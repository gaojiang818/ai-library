import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "AI 图书馆 — 面向零基础小白与职场人的免费 AI 学习书馆",
  description:
    "不用写代码、不讲晦涩术语。AI 图书馆汇集零基础 AI 通识、万能提示词、周报 PPT Excel 办公提效与行业实战指南，搭配 AI 馆员为你定制专属学习书单。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="page-shell">
          <SiteHeader />
          <main className="main-content">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
