"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { PlusCircle, Trash2 } from "lucide-react";
import {
  CATEGORY_META,
  DIFFICULTY_META,
  type AccessTier,
  type Book,
  type CategoryKey,
  type Difficulty,
} from "@/lib/types";

const CATEGORIES = Object.keys(CATEGORY_META) as CategoryKey[];
const DIFFICULTIES = Object.keys(DIFFICULTY_META) as Difficulty[];

export function AdminManager({ initialBooks }: { initialBooks: Book[] }) {
  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [author, setAuthor] = useState("AI 图书馆馆长");
  const [category, setCategory] = useState<CategoryKey>("office");
  const [difficulty, setDifficulty] = useState<Difficulty>("zero");
  const [readMinutes, setReadMinutes] = useState(10);
  const [audience, setAudience] = useState("零基础小白与上班族");
  const [summary, setSummary] = useState("");
  const [contentText, setContentText] = useState("");
  const [promptTitle, setPromptTitle] = useState("");
  const [promptBody, setPromptBody] = useState("");
  const [tagsRaw, setTagsRaw] = useState("");
  const [accessTier, setAccessTier] = useState<AccessTier>("free");
  const [affiliateUrl, setAffiliateUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !summary.trim() || submitting) return;

    setSubmitting(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subtitle,
          author,
          category,
          difficulty,
          readMinutes,
          audience,
          summary,
          contentText,
          promptTitle,
          promptBody,
          tags: tagsRaw
            .split(/[,，\s]+/)
            .map((t) => t.trim())
            .filter(Boolean),
          accessTier,
          affiliateUrl,
        }),
      });
      const data = (await res.json()) as { book?: Book; error?: string };
      if (!res.ok || !data.book) {
        setStatusMsg(data.error || "添加失败，请重试。");
        return;
      }

      setBooks((prev) => [data.book!, ...prev]);
      setTitle("");
      setSubtitle("");
      setSummary("");
      setContentText("");
      setPromptTitle("");
      setPromptBody("");
      setTagsRaw("");
      setAffiliateUrl("");
      setStatusMsg(`已上架《${data.book.title}》，AI 馆员和书架搜索已自动收录！`);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number, bookTitle: string) {
    const res = await fetch(`/api/books/${id}`, { method: "DELETE" });
    if (res.ok) {
      setBooks((prev) => prev.filter((b) => b.id !== id));
      setStatusMsg(`已下架《${bookTitle}》。`);
    }
  }

  return (
    <div style={{ display: "grid", gap: "28px" }}>
      <section className="path-full-card" style={{ marginBottom: 0 }}>
        <h2
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "1.35rem",
            margin: "0 0 6px",
          }}
        >
          上架新书目 / 实战指南
        </h2>
        <p
          style={{
            margin: "0 0 20px",
            fontSize: "0.9rem",
            color: "var(--ink-secondary)",
          }}
        >
          新增的内容会立刻写入本地 SQLite，并自动被首页搜索与「AI 馆员」推荐引擎收录。
        </p>

        <form onSubmit={handleCreate}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="admin-title">书名 / 指南标题 *</label>
              <input
                id="admin-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：用 AI 10 分钟写好年终总结"
              />
            </div>

            <div className="field">
              <label htmlFor="admin-subtitle">一句话副标题</label>
              <input
                id="admin-subtitle"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="例如：把一年琐碎工作提炼成有亮点的成绩单"
              />
            </div>

            <div className="field">
              <label htmlFor="admin-category">所属分类</label>
              <select
                id="admin-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryKey)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_META[c].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="admin-difficulty">面向难度</label>
              <select
                id="admin-difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {DIFFICULTY_META[d].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="admin-author">作者 / 整理者</label>
              <input
                id="admin-author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="admin-minutes">预计阅读分钟数</label>
              <input
                id="admin-minutes"
                type="number"
                min={3}
                max={90}
                value={readMinutes}
                onChange={(e) => setReadMinutes(Number(e.target.value) || 10)}
              />
            </div>

            <div className="field">
              <label htmlFor="admin-audience">适合人群</label>
              <input
                id="admin-audience"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="例如：职场新人、行政、运营"
              />
            </div>

            <div className="field">
              <label htmlFor="admin-tags">关键词标签（用逗号分隔）</label>
              <input
                id="admin-tags"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                placeholder="例如：年终总结, 汇报, 职场, 办公提效"
              />
            </div>

            <div className="field full">
              <label htmlFor="admin-summary">核心简介 *</label>
              <textarea
                id="admin-summary"
                required
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="用两三句大白话说明这篇指南帮读者解决什么问题…"
              />
            </div>

            <div className="field full">
              <label htmlFor="admin-content">导读正文（空行分段）</label>
              <textarea
                id="admin-content"
                rows={4}
                value={contentText}
                onChange={(e) => setContentText(e.target.value)}
                placeholder="写下具体步骤、职场案例和避坑提醒…"
              />
            </div>

            <div className="field">
              <label htmlFor="admin-prompt-title">附带提示词模板名称（可选）</label>
              <input
                id="admin-prompt-title"
                value={promptTitle}
                onChange={(e) => setPromptTitle(e.target.value)}
                placeholder="例如：年终总结一键提炼模板"
              />
            </div>

            <div className="field">
              <label htmlFor="admin-tier">权限预留（V1 全馆免费）</label>
              <select
                id="admin-tier"
                value={accessTier}
                onChange={(e) => setAccessTier(e.target.value as AccessTier)}
              >
                <option value="free">免费开放（V1 推荐）</option>
                <option value="member">标记为未来会员专栏（V1 仍可免费读）</option>
              </select>
            </div>

            <div className="field full">
              <label htmlFor="admin-prompt-body">提示词模板内容（可选）</label>
              <textarea
                id="admin-prompt-body"
                rows={3}
                value={promptBody}
                onChange={(e) => setPromptBody(e.target.value)}
                placeholder="粘贴读者可以直接复制套用的提示词…"
              />
            </div>

            <div className="field full">
              <label htmlFor="admin-affiliate">延伸资源 / 联盟链接（可选预留）</label>
              <input
                id="admin-affiliate"
                type="url"
                value={affiliateUrl}
                onChange={(e) => setAffiliateUrl(e.target.value)}
                placeholder="https://...（后续可挂正版书籍或工具推广链接）"
              />
            </div>
          </div>

          <div
            style={{
              marginTop: "18px",
              display: "flex",
              alignItems: "center",
              gap: "14px",
              flexWrap: "wrap",
            }}
          >
            <button
              id="admin-submit-book"
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              <PlusCircle size={16} aria-hidden="true" />
              <span>{submitting ? "正在上架…" : "发布到 AI 图书馆"}</span>
            </button>
            {statusMsg && (
              <span
                style={{
                  fontSize: "0.9rem",
                  color: "var(--accent-forest)",
                  fontWeight: 600,
                }}
              >
                {statusMsg}
              </span>
            )}
          </div>
        </form>
      </section>

      <section className="path-full-card" style={{ marginBottom: 0 }}>
        <h2
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "1.28rem",
            margin: "0 0 10px",
          }}
        >
          商业化演进备忘（供馆长参考，读者端无广告无付费墙）
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "14px",
            fontSize: "0.88rem",
            color: "var(--ink-secondary)",
          }}
        >
          <div className="outline-item">
            <div className="outline-item-title">阶段 1（当前）：全免费引流</div>
            <div className="outline-item-desc">
              聚焦小白与职场入门，用免费实用指南 + AI 馆员书单积累首批真实读者和口碑分享。
            </div>
          </div>
          <div className="outline-item">
            <div className="outline-item-title">阶段 2（有稳定用户后）：开启会员</div>
            <div className="outline-item-desc">
              数据库已预留 <code>access_tier</code> 字段，后续可平滑开启会员深度专栏、岗位模板包和真实大模型无限畅聊。
            </div>
          </div>
          <div className="outline-item">
            <div className="outline-item-title">阶段 3（规模化）：生态返佣 + 企业版</div>
            <div className="outline-item-desc">
              结合已预留的 <code>affiliate_url</code> 外链做正版书籍与实用 AI 工具分佣，或面向小团队推出企业内训馆。
            </div>
          </div>
        </div>
      </section>

      <section className="path-full-card" style={{ marginBottom: 0 }}>
        <h2
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "1.28rem",
            margin: "0 0 16px",
          }}
        >
          当前馆藏列表（共 {books.length} 篇）
        </h2>
        <div style={{ display: "grid", gap: "10px" }}>
          {books.map((book) => (
            <div key={book.id} className="path-step-row">
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.96rem" }}>
                  <Link href={`/books/${book.slug}`}>{book.title}</Link>
                </div>
                <div style={{ fontSize: "0.83rem", color: "var(--ink-muted)" }}>
                  {CATEGORY_META[book.category]?.label} ·{" "}
                  {DIFFICULTY_META[book.difficulty]?.label} · 约 {book.readMinutes} 分钟
                  {book.accessTier === "member" ? " · [预留会员标记]" : " · 免费"}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => void handleDelete(book.id, book.title)}
              >
                <Trash2 size={14} aria-hidden="true" />
                <span>删除</span>
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
