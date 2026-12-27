"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Save, Trash2 } from "lucide-react";
import { CATEGORY_META, type ShelfItem, type ShelfStatus } from "@/lib/types";

const STATUS_TABS: Array<{ value: "all" | ShelfStatus; label: string }> = [
  { value: "all", label: "全部收藏" },
  { value: "reading", label: "正在读" },
  { value: "want", label: "想读" },
  { value: "done", label: "已读完" },
];

export function ShelfManager({ initialItems }: { initialItems: ShelfItem[] }) {
  const [items, setItems] = useState<ShelfItem[]>(initialItems);
  const [filter, setFilter] = useState<"all" | ShelfStatus>("all");
  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>(() =>
    Object.fromEntries(initialItems.map((i) => [i.bookId, i.notes]))
  );
  const [savedNotice, setSavedNotice] = useState<number | null>(null);

  const visible =
    filter === "all" ? items : items.filter((item) => item.status === filter);

  async function updateItem(bookId: number, status: ShelfStatus, notes?: string) {
    const res = await fetch("/api/shelf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookId,
        status,
        notes: notes !== undefined ? notes : noteDrafts[bookId] ?? "",
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { items: ShelfItem[] };
      setItems(data.items);
      setSavedNotice(bookId);
      setTimeout(() => setSavedNotice(null), 1800);
    }
  }

  async function removeItem(bookId: number) {
    const res = await fetch(`/api/shelf?bookId=${bookId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = (await res.json()) as { items: ShelfItem[] };
      setItems(data.items);
    }
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          marginBottom: "22px",
        }}
      >
        {STATUS_TABS.map((tab) => {
          const count =
            tab.value === "all"
              ? items.length
              : items.filter((i) => i.status === tab.value).length;
          return (
            <button
              key={tab.value}
              id={`shelf-tab-${tab.value}`}
              type="button"
              className={`filter-pill${filter === tab.value ? " active" : ""}`}
              onClick={() => setFilter(tab.value)}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="empty-state">
          <BookOpen
            size={30}
            color="var(--ink-muted)"
            style={{ margin: "0 auto 10px" }}
            aria-hidden="true"
          />
          <p style={{ fontWeight: 600, color: "var(--ink-primary)", margin: "0 0 6px" }}>
            这个分类下还没有书籍
          </p>
          <p style={{ margin: "0 0 18px", fontSize: "0.9rem" }}>
            去馆藏书架挑一篇你感兴趣的小白/职场指南，点击「加入书架」即可开始追踪。
          </p>
          <Link href="/" className="btn btn-primary btn-sm">
            去逛馆藏书架
          </Link>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "16px" }}>
          {visible.map((item) => (
            <div key={item.bookId} className="path-full-card" style={{ marginBottom: 0 }}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "14px",
                  marginBottom: "14px",
                }}
              >
                <div>
                  <span className="badge badge-neutral" style={{ marginBottom: "8px" }}>
                    {CATEGORY_META[item.book.category]?.label}
                  </span>
                  <h2
                    style={{
                      fontFamily: "var(--font-serif)",
                      fontSize: "1.25rem",
                      margin: "0 0 4px",
                    }}
                  >
                    <Link href={`/books/${item.book.slug}`}>{item.book.title}</Link>
                  </h2>
                  <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
                    {item.book.subtitle}
                  </p>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  {(["want", "reading", "done"] as ShelfStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`status-btn${item.status === st ? " active" : ""}`}
                      style={{ padding: "6px 12px" }}
                      onClick={() => void updateItem(item.bookId, st)}
                    >
                      {st === "want" ? "想读" : st === "reading" ? "在读" : "已读完"}
                    </button>
                  ))}
                  <Link
                    href={`/books/${item.book.slug}`}
                    className="btn btn-secondary btn-sm"
                  >
                    <span>继续阅读</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <textarea
                  className="note-textarea"
                  style={{ minHeight: "64px", marginBottom: 0, flex: 1 }}
                  value={noteDrafts[item.bookId] ?? ""}
                  onChange={(e) =>
                    setNoteDrafts((prev) => ({
                      ...prev,
                      [item.bookId]: e.target.value,
                    }))
                  }
                  placeholder="在这里写下你的阅读笔记或准备套用的工作场景…"
                />
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() =>
                      void updateItem(
                        item.bookId,
                        item.status,
                        noteDrafts[item.bookId] ?? ""
                      )
                    }
                  >
                    <Save size={14} aria-hidden="true" />
                    <span>{savedNotice === item.bookId ? "已保存" : "保存笔记"}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => void removeItem(item.bookId)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>移出</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
