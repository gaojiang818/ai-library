import Link from "next/link";
import { Clock } from "lucide-react";
import { CATEGORY_META, DIFFICULTY_META, type Book } from "@/lib/types";

export function BookCard({ book }: { book: Book }) {
  const cat = CATEGORY_META[book.category];
  const diff = DIFFICULTY_META[book.difficulty];

  return (
    <Link
      href={`/books/${book.slug}`}
      className="book-card"
      id={`book-card-${book.slug}`}
    >
      <div className={`book-cover cover-${book.coverTheme}`}>
        <div className="cover-top-row">
          <span className="cover-cat-label">{cat.label}</span>
          <span>免费阅读</span>
        </div>
        <h3 className="cover-title">{book.title}</h3>
      </div>

      <div className="book-body">
        <div className="book-meta-row">
          <span className={`badge badge-difficulty-${book.difficulty}`}>
            {diff.label}
          </span>
          <span className="book-time">
            <Clock size={14} aria-hidden="true" />
            约 {book.readMinutes} 分钟
          </span>
        </div>

        <p className="book-summary">{book.summary}</p>

        <div className="book-audience">适合：{book.audience}</div>
      </div>
    </Link>
  );
}
