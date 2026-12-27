import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquareText } from "lucide-react";
import { listLearningPaths, listShelfItems } from "@/lib/db";
import { PathsBoard } from "@/components/PathsBoard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "新手与职场 AI 学习路线 — AI 图书馆",
  description:
    "按先后顺序编排的零基础 AI 入门路线与职场办公提效书单，同步收纳你通过 AI 馆员保存的个性化学习计划。",
};

export default function PathsPage() {
  const paths = listLearningPaths();
  const doneBookIds = listShelfItems()
    .filter((item) => item.status === "done")
    .map((item) => item.bookId);

  return (
    <div className="container" style={{ padding: "32px 24px 48px" }}>
      <div className="section-header" style={{ marginBottom: "28px" }}>
        <div>
          <h1 className="section-title" style={{ fontSize: "1.95rem" }}>
            系统学习路线与专属书单
          </h1>
          <p className="section-desc">
            不知道按什么顺序看？直接选一条适合你的路线按步骤阅读；你在「AI 馆员」里保存的定制书单也会自动出现在这里。
          </p>
        </div>
        <Link href="/librarian" className="btn btn-primary">
          <MessageSquareText size={16} aria-hidden="true" />
          <span>让 AI 馆员帮我定制新书单</span>
        </Link>
      </div>

      <PathsBoard initialPaths={paths} doneBookIds={doneBookIds} />
    </div>
  );
}
