import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <div className="footer-title">AI 图书馆</div>
          <div>
            专为零基础小白与职场入门打造的免费 AI 学习书馆 · 讲大白话，学了就能用
          </div>
        </div>
        <div className="footer-links">
          <Link href="/">馆藏书架</Link>
          <Link href="/librarian">AI 馆员推荐</Link>
          <Link href="/paths">新手学习路线</Link>
          <Link href="/shelf">我的书架</Link>
          <Link href="/admin">馆长书目管理</Link>
        </div>
      </div>
    </footer>
  );
}
