"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  Library,
  MessageSquareText,
  Settings2,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "馆藏书架", icon: Library },
  { href: "/librarian", label: "AI 馆员", icon: MessageSquareText },
  { href: "/paths", label: "学习路线", icon: Compass },
  { href: "/shelf", label: "我的书架", icon: BookOpen },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand-link" id="nav-brand">
          <span className="brand-mark" aria-hidden="true">
            <BookOpen size={18} />
          </span>
          <span>AI 图书馆</span>
          <span className="brand-tag">全馆免费</span>
        </Link>

        <nav className="nav-links" aria-label="主导航">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/" || pathname.startsWith("/books/")
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                id={`nav-${item.href === "/" ? "home" : item.href.slice(1)}`}
                className={`nav-link${isActive ? " active" : ""}`}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <Link
            href="/admin"
            id="nav-admin"
            className={`nav-link nav-link-subtle${
              pathname.startsWith("/admin") ? " active" : ""
            }`}
          >
            <Settings2 size={15} aria-hidden="true" />
            <span>馆长管理</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
