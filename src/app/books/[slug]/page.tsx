import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, ExternalLink, Users } from "lucide-react";
import { getBookBySlug, getShelfItemByBookId, listBooks } from "@/lib/db";
import { CATEGORY_META, DIFFICULTY_META } from "@/lib/types";
import { BookReaderActions } from "@/components/BookReaderActions";
import { PromptCopyCard } from "@/components/PromptCopyCard";
import { BookCard } from "@/components/BookCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const book = getBookBySlug(slug);
  if (!book) {
    return { title: "未找到书籍 — AI 图书馆" };
  }
  return {
    title: `${book.title} — AI 图书馆`,
    description: book.summary,
  };
}

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const book = getBookBySlug(slug);

  if (!book) {
    notFound();
  }

  const shelf = getShelfItemByBookId(book.id);
  const related = listBooks({ category: book.category })
    .filter((b) => b.slug !== book.slug)
    .slice(0, 3);

  const cat = CATEGORY_META[book.category];
  const diff = DIFFICULTY_META[book.difficulty];

  return (
    <div className="container">
      <div className="reader-layout">
        <article className="reader-main">
          <Link href="/" className="breadcrumb">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>返回馆藏书架</span>
          </Link>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span className="badge badge-neutral">{cat.label}</span>
            <span className={`badge badge-difficulty-${book.difficulty}`}>
              {diff.label}
            </span>
            <span className="badge badge-free">全本免费开放</span>
          </div>

          <h1 className="reader-title">{book.title}</h1>
          <p className="reader-subtitle">{book.subtitle}</p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "18px",
              fontSize: "0.88rem",
              color: "var(--ink-muted)",
              paddingBottom: "18px",
              borderBottom: "1px solid var(--border-hairline)",
            }}
          >
            <span>整理者：{book.author}</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              <Clock size={14} aria-hidden="true" />约 {book.readMinutes} 分钟读完
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              <Users size={14} aria-hidden="true" />
              适合：{book.audience}
            </span>
          </div>

          {book.takeaways.length > 0 && (
            <div className="reader-info-box">
              <h2>读完这篇你能带走什么</h2>
              <ul className="takeaway-list">
                {book.takeaways.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {book.outline.length > 0 && (
            <section style={{ marginBottom: "28px" }}>
              <h2
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "1.2rem",
                  margin: "0 0 12px",
                }}
              >
                内容导览目录
              </h2>
              <div className="outline-grid">
                {book.outline.map((item) => (
                  <div key={item.title} className="outline-item">
                    <div className="outline-item-title">{item.title}</div>
                    <div className="outline-item-desc">{item.summary}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {book.sections.map((section) => (
            <section key={section.heading} className="reader-article-section">
              <h2>{section.heading}</h2>
              {section.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
              {section.callout && (
                <div className="reader-callout">{section.callout}</div>
              )}
            </section>
          ))}

          {book.promptTemplates.length > 0 && (
            <section style={{ marginTop: "36px" }}>
              <h2
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "1.32rem",
                  margin: "0 0 6px",
                }}
              >
                拿来即用的提示词模板
              </h2>
              <p
                style={{
                  fontSize: "0.9rem",
                  color: "var(--ink-secondary)",
                  margin: "0 0 16px",
                }}
              >
                把双大括号里的文字替换成你自己的信息，直接复制到任意 AI 对话工具里就能用。
              </p>
              {book.promptTemplates.map((tpl, idx) => (
                <PromptCopyCard key={tpl.title} template={tpl} index={idx} />
              ))}
            </section>
          )}

          {book.affiliateUrl && (
            <div
              style={{
                marginTop: "28px",
                padding: "16px 18px",
                borderRadius: "12px",
                background: "var(--bg-parchment)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
              }}
            >
              <span style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
                延伸工具与推荐阅读资源
              </span>
              <a
                href={book.affiliateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <span>前往查看</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          )}
        </article>

        <aside className="reader-sidebar">
          <div
            className={`book-cover cover-${book.coverTheme}`}
            style={{ borderRadius: "var(--radius-lg)", minHeight: "152px" }}
          >
            <div className="cover-top-row">
              <span className="cover-cat-label">{cat.label}</span>
              <span>AI 图书馆</span>
            </div>
            <div className="cover-title">{book.title}</div>
          </div>

          <BookReaderActions
            bookId={book.id}
            bookSlug={book.slug}
            initialStatus={shelf?.status || null}
            initialNotes={shelf?.notes || ""}
          />
        </aside>
      </div>

      {related.length > 0 && (
        <section style={{ paddingBottom: "24px" }}>
          <h2 className="section-title" style={{ marginBottom: "18px" }}>
            同主题推荐接着读
          </h2>
          <div className="book-grid">
            {related.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
