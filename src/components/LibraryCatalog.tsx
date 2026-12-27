"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import {
  CATEGORY_META,
  DIFFICULTY_META,
  type Book,
  type CategoryKey,
  type Difficulty,
} from "@/lib/types";
import { BookCard } from "./BookCard";

const CATEGORY_LIST = Object.keys(CATEGORY_META) as CategoryKey[];
const DIFFICULTY_LIST = Object.keys(DIFFICULTY_META) as Difficulty[];

export function LibraryCatalog({ initialBooks }: { initialBooks: Book[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [query, setQuery] = useState("");

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialBooks.filter((book) => {
      if (selectedCategory !== "all" && book.category !== selectedCategory) {
        return false;
      }
      if (
        selectedDifficulty !== "all" &&
        book.difficulty !== selectedDifficulty
      ) {
        return false;
      }
      if (!q) return true;

      const haystack = [
        book.title,
        book.subtitle,
        book.summary,
        book.audience,
        book.tags.join(" "),
        CATEGORY_META[book.category].label,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [initialBooks, selectedCategory, selectedDifficulty, query]);

  const hasFilter =
    selectedCategory !== "all" ||
    selectedDifficulty !== "all" ||
    query.trim().length > 0;

  return (
    <div>
      <div className="catalog-toolbar">
        <div className="toolbar-top">
          <div className="search-box">
            <Search size={17} className="search-box-icon" aria-hidden="true" />
            <input
              id="catalog-search-input"
              type="search"
              className="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索主题、岗位或工具，如：周报、PPT、Excel、提示词、小红书…"
              aria-label="搜索馆藏书籍"
            />
          </div>

          <div className="difficulty-tabs" role="group" aria-label="按难度筛选">
            <button
              id="diff-all"
              type="button"
              className={`filter-pill${
                selectedDifficulty === "all" ? " active" : ""
              }`}
              onClick={() => setSelectedDifficulty("all")}
            >
              全部难度
            </button>
            {DIFFICULTY_LIST.map((diff) => (
              <button
                key={diff}
                id={`diff-${diff}`}
                type="button"
                className={`filter-pill${
                  selectedDifficulty === diff ? " active" : ""
                }`}
                onClick={() => setSelectedDifficulty(diff)}
              >
                {DIFFICULTY_META[diff].label}
              </button>
            ))}
          </div>
        </div>

        <div className="category-tabs" role="group" aria-label="按分类筛选">
          <button
            id="cat-all"
            type="button"
            className={`category-pill${
              selectedCategory === "all" ? " active" : ""
            }`}
            onClick={() => setSelectedCategory("all")}
          >
            全部馆藏 ({initialBooks.length})
          </button>
          {CATEGORY_LIST.map((cat) => {
            const count = initialBooks.filter((b) => b.category === cat).length;
            return (
              <button
                key={cat}
                id={`cat-${cat}`}
                type="button"
                className={`category-pill${
                  selectedCategory === cat ? " active" : ""
                }`}
                onClick={() => setSelectedCategory(cat)}
              >
                {CATEGORY_META[cat].label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {hasFilter && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "16px",
            fontSize: "0.9rem",
            color: "var(--ink-secondary)",
          }}
        >
          <span>共找到 {filteredBooks.length} 篇匹配资料</span>
          <button
            id="reset-catalog-filters"
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setSelectedCategory("all");
              setSelectedDifficulty("all");
              setQuery("");
            }}
          >
            <X size={14} aria-hidden="true" />
            重置筛选
          </button>
        </div>
      )}

      {filteredBooks.length === 0 ? (
        <div className="empty-state">
          <p style={{ marginTop: 0, fontWeight: 600, color: "var(--ink-primary)" }}>
            没有找到完全匹配的书籍
          </p>
          <p style={{ marginBottom: "18px" }}>
            可以试试换个关键词，或者直接让 AI 馆员根据你的场景帮你推荐。
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSelectedCategory("all");
              setSelectedDifficulty("all");
              setQuery("");
            }}
          >
            查看全部免费馆藏
          </button>
        </div>
      ) : (
        <div className="book-grid">
          {filteredBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
