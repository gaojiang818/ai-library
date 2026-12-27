import type { Metadata } from "next";
import { getActiveProviderMode } from "@/lib/ai/librarian";
import { getBookBySlug, listChatMessages } from "@/lib/db";
import { LibrarianChat } from "@/components/LibrarianChat";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI 馆员找书与书单定制 — AI 图书馆",
  description:
    "向 AI 馆员描述你的职业、困惑或学习目标，立刻获取面向零基础与职场人士的免费定制学习书单。",
};

export default async function LibrarianPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; book?: string }>;
}) {
  const params = await searchParams;
  const initialMessages = listChatMessages(40);
  const providerMode = getActiveProviderMode();
  const focusBook = params.book ? getBookBySlug(params.book) : null;

  return (
    <div className="container librarian-page">
      <div style={{ marginBottom: "22px" }}>
        <h1 className="section-title" style={{ fontSize: "1.9rem" }}>
          AI 馆员 · 帮你找书和排顺序
        </h1>
        <p className="section-desc">
          不用自己大海捞针。说说你是做什么工作的、想解决什么麻烦，AI 馆员会从馆藏中为你挑出最顺手的几篇，并支持一键保存为个人学习书单。
        </p>
      </div>

      <LibrarianChat
        initialMessages={initialMessages}
        providerMode={providerMode}
        initialQuery={params.q}
        focusBook={focusBook}
      />
    </div>
  );
}
