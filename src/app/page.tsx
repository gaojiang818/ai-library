import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, MessageSquareText } from "lucide-react";
import { getLibraryStats, listBooks, listLearningPaths } from "@/lib/db";
import { HeroAskBox } from "@/components/HeroAskBox";
import { LibraryCatalog } from "@/components/LibraryCatalog";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const books = listBooks();
  const paths = listLearningPaths().filter((p) => p.source === "curated");
  const stats = getLibraryStats();

  return (
    <div>
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">
              零代码 · 讲人话 · 专注小白与职场入门
            </div>
            <h1 className="hero-title">
              把晦涩的 AI 知识，
              <br />
              变成人人读得懂的实战书架
            </h1>
            <p className="hero-subtitle">
              不需要编程基础，也不贩卖焦虑。这里精选了从零基础通识、万能提示词到周报、PPT、Excel
              提效的免费指南，还有 24 小时在线的 AI 馆员为你按需配书单。
            </p>

            <HeroAskBox />

            <div className="hero-stats">
              <div className="hero-stat">
                <strong>{stats.bookCount}</strong> 篇精选实战指南
              </div>
              <div className="hero-stat">
                <strong>{stats.pathCount}</strong> 条体系化学习路线
              </div>
              <div className="hero-stat">
                <strong>100%</strong> 第一版全馆免费开放
              </div>
            </div>
          </div>

          <div className="hero-visual-frame">
            <Image
              src="/images/hero-library.jpg"
              alt="阳光洒在温暖木质书桌与整齐书堆上的 AI 图书馆插画"
              width={960}
              height={600}
              priority
              className="hero-visual-img"
              style={{ height: "auto" }}
            />
            <div className="hero-visual-caption">
              <span>不知道从哪本开始读？让 AI 馆员根据你的岗位挑 3 本。</span>
              <Link
                href="/librarian"
                className="btn btn-secondary btn-sm"
                id="hero-card-librarian-link"
              >
                去问馆员
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block" id="catalog">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">精选馆藏书架</h2>
              <p className="section-desc">
                每篇资料都包含大白话导读、避坑提醒，以及可直接复制套用的提示词模板。
              </p>
            </div>
            <Link href="/librarian" className="btn btn-secondary btn-sm">
              <MessageSquareText size={15} aria-hidden="true" />
              <span>按我的工作场景找书</span>
            </Link>
          </div>

          <LibraryCatalog initialBooks={books} />
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">跟着路线学，不走弯路</h2>
              <p className="section-desc">
                为不同起点的读者排好先后顺序，每天 15 分钟稳步上手。
              </p>
            </div>
            <Link href="/paths" className="btn btn-ghost btn-sm">
              <span>查看全部路线</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="paths-preview-grid">
            {paths.slice(0, 3).map((lp) => (
              <Link
                key={lp.id}
                href="/paths"
                className="path-preview-card"
                id={`home-path-${lp.slug}`}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                  }}
                >
                  <span className="badge badge-free">{lp.estimatedDays}</span>
                  <span
                    style={{
                      fontSize: "0.82rem",
                      color: "var(--ink-muted)",
                    }}
                  >
                    共 {lp.books.length} 篇
                  </span>
                </div>
                <h3 className="path-preview-title">{lp.title}</h3>
                <p className="path-preview-desc">{lp.description}</p>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "0.86rem",
                    fontWeight: 600,
                    color: "var(--accent-forest)",
                  }}
                >
                  <Compass size={15} aria-hidden="true" />
                  <span>查看分步书单</span>
                </div>
              </Link>
            ))}
          </div>

          <div className="open-notice-banner">
            <div>
              <div
                style={{
                  fontFamily: "var(--font-serif)",
                  fontWeight: 700,
                  fontSize: "1.12rem",
                  marginBottom: "4px",
                }}
              >
                第一版全馆免费开放，欢迎收藏分享给想学 AI 的朋友
              </div>
              <div style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
                所有入门指南、提示词模板与 AI 馆员定制书单均可免费使用；你也可以在「馆长管理」随时补充自己的原创书目。
              </div>
            </div>
            <Link href="/librarian" className="btn btn-primary">
              免费体验 AI 馆员
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
