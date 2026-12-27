import type { Metadata } from "next";
import Link from "next/link";
import { Compass } from "lucide-react";
import { listShelfItems } from "@/lib/db";
import { ShelfManager } from "@/components/ShelfManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "我的书架与学习笔记 — AI 图书馆",
  description: "管理你在 AI 图书馆收藏的免费入门指南、追踪阅读状态并记录实操笔记。",
};

export default function ShelfPage() {
  const items = listShelfItems();

  return (
    <div className="container" style={{ padding: "32px 24px 48px" }}>
      <div className="section-header" style={{ marginBottom: "24px" }}>
        <div>
          <h1 className="section-title" style={{ fontSize: "1.95rem" }}>
            我的书架
          </h1>
          <p className="section-desc">
            收藏正在读或想读的 AI 指南，随时记录可以直接带到工作里的心得。所有数据自动保存在本地 SQLite 数据库。
          </p>
        </div>
        <Link href="/paths" className="btn btn-secondary btn-sm">
          <Compass size={15} aria-hidden="true" />
          <span>查看学习路线进度</span>
        </Link>
      </div>

      <ShelfManager initialItems={items} />
    </div>
  );
}
