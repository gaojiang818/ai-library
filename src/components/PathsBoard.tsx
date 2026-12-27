"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Clock, Sparkles, Trash2 } from "lucide-react";
import { DIFFICULTY_META, type LearningPath } from "@/lib/types";

export function PathsBoard({
  initialPaths,
  doneBookIds,
}: {
  initialPaths: LearningPath[];
  doneBookIds: number[];
}) {
  const [paths, setPaths] = useState<LearningPath[]>(initialPaths);
  const doneSet = new Set(doneBookIds);

  async function handleDeleteCustomPath(id: number) {
    const res = await fetch(`/api/paths?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setPaths((prev) => prev.filter((p) => p.id !== id));
    }
  }

  return (
    <div>
      {paths.map((lp) => {
        const total = lp.books.length;
        const completed = lp.books.filter((item) =>
          doneSet.has(item.book.id)
        ).length;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

        return (
          <section key={lp.id} className="path-full-card">
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "14px",
              }}
            >
              <div style={{ maxWidth: "680px" }}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "8px",
                    marginBottom: "8px",
                  }}
                >
                  {lp.source === "ai_generated" ? (
                    <span className="badge badge-difficulty-workplace">
                      <Sparkles size={12} aria-hidden="true" />
                      AI 馆员定制书单
                    </span>
                  ) : (
                    <span className="badge badge-free">官方精选路线</span>
                  )}
                  <span className="badge badge-neutral">{lp.estimatedDays}</span>
                  <span className="badge badge-neutral">
                    适合：{lp.targetAudience}
                  </span>
                </div>
                <h2
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: "1.4rem",
                    margin: "0 0 6px",
                  }}
                >
                  {lp.title}
                </h2>
                <p
                  style={{
                    margin: 0,
                    color: "var(--ink-secondary)",
                    fontSize: "0.94rem",
                  }}
                >
                  {lp.description}
                </p>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: "8px",
                }}
              >
                <div style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>
                  已完成 <strong>{completed}</strong> / {total} 篇（{percent}%）
                </div>
                <div className="progress-track" aria-label={`完成进度 ${percent}%`}>
                  <div
                    className="progress-fill"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                {lp.source === "ai_generated" && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => void handleDeleteCustomPath(lp.id)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>删除此定制书单</span>
                  </button>
                )}
              </div>
            </div>

            <div className="path-steps-list">
              {lp.books.map((entry) => {
                const isDone = doneSet.has(entry.book.id);
                return (
                  <Link
                    key={`${lp.id}-${entry.book.id}`}
                    href={`/books/${entry.book.slug}`}
                    className="path-step-row"
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "14px",
                      }}
                    >
                      <span className={`step-num${isDone ? " done" : ""}`}>
                        {isDone ? <Check size={15} /> : entry.stepOrder}
                      </span>
                      <div>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: "0.98rem",
                            marginBottom: "2px",
                          }}
                        >
                          {entry.book.title}
                        </div>
                        <div
                          style={{
                            fontSize: "0.86rem",
                            color: "var(--ink-secondary)",
                          }}
                        >
                          {entry.reason}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        flexShrink: 0,
                      }}
                    >
                      <span
                        className={`badge badge-difficulty-${entry.book.difficulty}`}
                      >
                        {DIFFICULTY_META[entry.book.difficulty].label}
                      </span>
                      <span
                        style={{
                          fontSize: "0.82rem",
                          color: "var(--ink-muted)",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "3px",
                        }}
                      >
                        <Clock size={13} aria-hidden="true" />
                        {entry.book.readMinutes} 分钟
                      </span>
                      <ArrowRight
                        size={16}
                        color="var(--accent-forest)"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
