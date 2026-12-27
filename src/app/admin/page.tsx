import type { Metadata } from "next";
import { listBooks } from "@/lib/db";
import { AdminManager } from "@/components/AdminManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "馆长书目管理 — AI 图书馆",
  description: "新增或管理 AI 图书馆的免费入门与职场指南，并查看后续会员化扩展字段。",
};

export default function AdminPage() {
  const books = listBooks();

  return (
    <div className="container" style={{ padding: "32px 24px 48px" }}>
      <div style={{ marginBottom: "24px" }}>
        <h1 className="section-title" style={{ fontSize: "1.95rem" }}>
          馆长书目管理
        </h1>
        <p className="section-desc">
          随时上架新的小白/职场 AI 指南与提示词模板。第一版默认全馆免费开放，后台已提前预留后续会员分级与外链字段。
        </p>
      </div>

      <AdminManager initialBooks={books} />
    </div>
  );
}
