"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Check,
  MessageSquareText,
  Save,
  Trash2,
} from "lucide-react";
import type { ShelfStatus } from "@/lib/types";

const STATUS_OPTIONS: Array<{ value: ShelfStatus; label: string }> = [
  { value: "want", label: "想读" },
  { value: "reading", label: "在读" },
  { value: "done", label: "已读完" },
];

export function BookReaderActions({
  bookId,
  bookSlug,
  initialStatus,
  initialNotes,
}: {
  bookId: number;
  bookSlug: string;
  initialStatus: ShelfStatus | null;
  initialNotes: string;
}) {
  const [status, setStatus] = useState<ShelfStatus | null>(initialStatus);
  const [notes, setNotes] = useState(initialNotes);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function saveShelf(nextStatus: ShelfStatus, nextNotes = notes) {
    setSaving(true);
    setFeedback("");
    try {
      const res = await fetch("/api/shelf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId,
          status: nextStatus,
          notes: nextNotes,
        }),
      });
      if (res.ok) {
        setStatus(nextStatus);
        setFeedback("已同步到「我的书架」");
        setTimeout(() => setFeedback(""), 2200);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove() {
    setSaving(true);
    try {
      const res = await fetch(`/api/shelf?bookId=${bookId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setStatus(null);
        setNotes("");
        setFeedback("已从书架移除");
        setTimeout(() => setFeedback(""), 2200);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div className="sidebar-card">
        <h3>阅读状态与个人笔记</h3>
        {!status ? (
          <div>
            <p
              style={{
                fontSize: "0.86rem",
                color: "var(--ink-secondary)",
                margin: "0 0 12px",
              }}
            >
              加入「我的书架」后，可以记录学习进度和自己的心得模板。
            </p>
            <button
              id="add-to-shelf-btn"
              type="button"
              className="btn btn-primary"
              style={{ width: "100%" }}
              disabled={saving}
              onClick={() => void saveShelf("reading")}
            >
              <Bookmark size={16} aria-hidden="true" />
              <span>加入书架并开始阅读</span>
            </button>
          </div>
        ) : (
          <div>
            <div className="status-btn-row">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  id={`shelf-status-${opt.value}`}
                  type="button"
                  className={`status-btn${status === opt.value ? " active" : ""}`}
                  disabled={saving}
                  onClick={() => void saveShelf(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <textarea
              id="book-notes-textarea"
              className="note-textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="随手记一句收获，比如明天上班准备用在哪个场景…"
            />

            <div style={{ display: "flex", gap: "8px" }}>
              <button
                id="save-notes-btn"
                type="button"
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
                disabled={saving}
                onClick={() => void saveShelf(status, notes)}
              >
                <Save size={14} aria-hidden="true" />
                <span>保存笔记</span>
              </button>
              <button
                id="remove-from-shelf-btn"
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={saving}
                onClick={() => void handleRemove()}
                title="移出书架"
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {feedback && (
          <div
            style={{
              marginTop: "10px",
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              fontSize: "0.82rem",
              color: "var(--accent-forest)",
              fontWeight: 600,
            }}
          >
            <Check size={14} aria-hidden="true" />
            <span>{feedback}</span>
          </div>
        )}
      </div>

      <div className="sidebar-card">
        <h3>结合你的工作接着问</h3>
        <p
          style={{
            fontSize: "0.86rem",
            color: "var(--ink-secondary)",
            margin: "0 0 14px",
          }}
        >
          看完还不确定怎么用在自己的岗位上？直接带这本书去找 AI 馆员聊聊。
        </p>
        <Link
          href={`/librarian?book=${encodeURIComponent(bookSlug)}`}
          className="btn btn-warm"
          style={{ width: "100%" }}
          id="ask-librarian-about-book"
        >
          <MessageSquareText size={16} aria-hidden="true" />
          <span>问 AI 馆员这本书</span>
        </Link>
      </div>
    </div>
  );
}
