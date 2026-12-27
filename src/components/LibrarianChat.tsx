"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Clock,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  CATEGORY_META,
  DIFFICULTY_META,
  type Book,
  type LibrarianChatMessage,
} from "@/lib/types";

const STARTER_PROMPTS = [
  {
    label: "零基础纯小白入门",
    text: "我是完全零基础的小白，平时没怎么用过 AI，也不知道选哪个工具，请给我安排一份轻松的入门书单。",
  },
  {
    label: "职场办公省时间",
    text: "我是普通上班族，每周写周报、整理会议纪要、做汇报 PPT 和处理 Excel 表格特别耗时，想立刻提效。",
  },
  {
    label: "HR 与行政专场",
    text: "我做 HR 和行政工作，平时要写岗位 JD、出面试题、策划公司活动和整理通知，AI 能怎么帮我？",
  },
  {
    label: "自媒体与文案去 AI 味",
    text: "我想用 AI 帮我做小红书和公众号内容，还想顺便做封面配图，但不想写出来一股明显的 AI 味。",
  },
  {
    label: "销售与运营实战",
    text: "我做销售和市场运营，想用 AI 做客户拜访前调研、练习应对客户嫌贵的话术，以及写活动推广文案。",
  },
  {
    label: "零代码搭私人助手",
    text: "我已经会用 AI 聊天了，但每次都要重复打一大段背景，怎么不用写代码搭出专属小助手和个人知识库？",
  },
];

export function LibrarianChat({
  initialMessages,
  providerMode,
  initialQuery,
  focusBook,
}: {
  initialMessages: LibrarianChatMessage[];
  providerMode: string;
  initialQuery?: string;
  focusBook?: Book | null;
}) {
  const [messages, setMessages] =
    useState<LibrarianChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [savedMsgIds, setSavedMsgIds] = useState<Record<number, boolean>>({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [activeFocusBook, setActiveFocusBook] = useState<Book | null>(
    focusBook || null
  );
  const autoSentRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  async function sendQuestion(text: string, bookSlug?: string) {
    const cleaned = text.trim();
    if (!cleaned || sending) return;

    setSending(true);
    setErrorMsg("");
    setInput("");

    try {
      const res = await fetch("/api/librarian", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: cleaned,
          focusBookSlug: bookSlug || activeFocusBook?.slug || undefined,
        }),
      });
      const data = (await res.json()) as {
        userMessage?: LibrarianChatMessage;
        assistantMessage?: LibrarianChatMessage;
        error?: string;
      };

      if (!res.ok || !data.userMessage || !data.assistantMessage) {
        setErrorMsg(data.error || "发送失败，请稍后重试。");
        return;
      }

      setMessages((prev) => [
        ...prev,
        data.userMessage!,
        data.assistantMessage!,
      ]);
      // Clear single-book focus after answering so follow-ups can explore broadly
      if (activeFocusBook) {
        setActiveFocusBook(null);
      }
    } catch {
      setErrorMsg("网络连接异常，请检查本地服务是否正常运行。");
    } finally {
      setSending(false);
    }
  }

  useEffect(() => {
    if (autoSentRef.current) return;
    const autoText = initialQuery?.trim()
      ? initialQuery.trim()
      : focusBook
      ? `我刚打开《${focusBook.title}》，请帮我总结最值得先看什么，以及读完后下一步看哪本？`
      : "";
    if (!autoText) return;

    autoSentRef.current = true;
    let cancelled = false;
    const bookSlug = focusBook?.slug;

    fetch("/api/librarian", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: autoText,
        focusBookSlug: bookSlug,
      }),
    })
      .then((res) => res.json())
      .then(
        (data: {
          userMessage?: LibrarianChatMessage;
          assistantMessage?: LibrarianChatMessage;
          error?: string;
        }) => {
          if (cancelled) return;
          if (data.userMessage && data.assistantMessage) {
            setMessages((prev) => [
              ...prev,
              data.userMessage!,
              data.assistantMessage!,
            ]);
            setActiveFocusBook(null);
          } else if (data.error) {
            setErrorMsg(data.error);
          }
        }
      )
      .catch(() => {
        if (!cancelled) {
          setErrorMsg("网络连接异常，请检查本地服务是否正常运行。");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [initialQuery, focusBook]);

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void sendQuestion(input);
  }

  async function handleClear() {
    if (sending) return;
    await fetch("/api/librarian", { method: "DELETE" });
    setMessages([]);
    setSavedMsgIds({});
  }

  async function handleSaveReadingList(msg: LibrarianChatMessage) {
    if (
      !msg.recommendations ||
      msg.recommendations.length === 0 ||
      savedMsgIds[msg.id]
    ) {
      return;
    }
    setSavingId(msg.id);
    try {
      const res = await fetch("/api/paths", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: msg.suggestedListTitle || "AI 馆员定制书单",
          description: msg.content.split("\n")[0] || "由 AI 馆员为你定制的免费学习书单。",
          targetAudience: "AI 馆员专属定制",
          items: msg.recommendations.map((rec) => ({
            slug: rec.slug,
            reason: `${rec.stepLabel}：${rec.reason}`,
          })),
        }),
      });
      if (res.ok) {
        setSavedMsgIds((prev) => ({ ...prev, [msg.id]: true }));
      }
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="librarian-layout">
      <aside className="librarian-panel">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "8px",
          }}
        >
          <Sparkles size={18} color="var(--accent-forest)" aria-hidden="true" />
          <h2
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "1.15rem",
              margin: 0,
            }}
          >
            快速选一个场景
          </h2>
        </div>
        <p
          style={{
            fontSize: "0.86rem",
            color: "var(--ink-secondary)",
            margin: "0 0 16px",
          }}
        >
          点下面任意按钮，AI 馆员会立刻为你生成顺序清晰、全免费的专属学习书单。
        </p>

        <div style={{ display: "grid", gap: "9px", marginBottom: "20px" }}>
          {STARTER_PROMPTS.map((item, idx) => (
            <button
              key={item.label}
              id={`librarian-preset-${idx}`}
              type="button"
              className="btn btn-secondary btn-sm"
              style={{
                justifyContent: "flex-start",
                textAlign: "left",
                whiteSpace: "normal",
                lineHeight: 1.4,
                padding: "10px 12px",
              }}
              disabled={sending}
              onClick={() => void sendQuestion(item.text)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div
          style={{
            padding: "14px",
            borderRadius: "10px",
            background: "var(--bg-paper)",
            border: "1px solid var(--border-hairline)",
            fontSize: "0.82rem",
            color: "var(--ink-secondary)",
          }}
        >
          <div
            style={{
              fontWeight: 700,
              color: "var(--ink-primary)",
              marginBottom: "4px",
            }}
          >
            当前引擎：
            {providerMode === "mock"
              ? "本地智能演示模式"
              : `真实大模型 (${providerMode.toUpperCase()})`}
          </div>
          <div>
            无需配置 Key 即可完整体验馆藏匹配与书单生成。后续在项目根目录的{" "}
            <code>.env.local</code> 填入 OpenAI 兼容或 Gemini API Key 即可无缝升级真实大模型对话。
          </div>
        </div>
      </aside>

      <section className="chat-shell" aria-label="AI 馆员对话窗口">
        <div className="chat-topbar">
          <div>
            <div style={{ fontWeight: 700, fontSize: "1rem" }}>
              AI 图书馆 · 专属 AI 馆员
            </div>
            <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>
              告诉我你的职业、痛点或想省下哪块时间，我从馆藏里帮你挑最顺手的几篇
            </div>
          </div>

          {messages.length > 0 && (
            <button
              id="librarian-clear-btn"
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => void handleClear()}
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>清空记录</span>
            </button>
          )}
        </div>

        <div className="chat-messages">
          {messages.length === 0 && !sending ? (
            <div style={{ margin: "auto 0", textAlign: "center", padding: "32px 16px" }}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: "14px",
                  background: "var(--accent-forest-soft)",
                  color: "var(--accent-forest)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "14px",
                }}
              >
                <BookOpen size={24} aria-hidden="true" />
              </div>
              <h3
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "1.25rem",
                  margin: "0 0 8px",
                }}
              >
                你好，欢迎来到 AI 图书馆
              </h3>
              <p
                style={{
                  color: "var(--ink-secondary)",
                  maxWidth: "460px",
                  margin: "0 auto",
                  fontSize: "0.93rem",
                }}
              >
                你可以直接用大白话告诉我你的工作岗位或平时最头疼的任务（例如“我是做行政的，每周整理会议纪要和活动通知很累”），我会帮你配好从易到难的免费书单。
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className={`chat-bubble-row ${msg.role}`}>
                <div className={`chat-bubble ${msg.role}`}>{msg.content}</div>

                {msg.role === "assistant" &&
                  msg.recommendations &&
                  msg.recommendations.length > 0 && (
                    <div className="rec-box">
                      <div className="rec-box-header">
                        <h4 className="rec-box-title">
                          {msg.suggestedListTitle || "为你挑选的推荐书单"}
                        </h4>
                        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                          {savedMsgIds[msg.id] ? (
                            <Link
                              href="/paths"
                              className="btn btn-secondary btn-sm"
                              id={`saved-list-link-${msg.id}`}
                            >
                              <BookmarkCheck size={15} aria-hidden="true" />
                              <span>已保存，去学习路线查看</span>
                            </Link>
                          ) : (
                            <button
                              id={`save-list-btn-${msg.id}`}
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={savingId === msg.id}
                              onClick={() => void handleSaveReadingList(msg)}
                            >
                              <BookmarkPlus size={15} aria-hidden="true" />
                              <span>
                                {savingId === msg.id
                                  ? "保存中…"
                                  : "一键保存为我的学习书单"}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="rec-cards">
                        {msg.recommendations.map((rec) => (
                          <Link
                            key={`${msg.id}-${rec.slug}`}
                            href={`/books/${rec.slug}`}
                            className="rec-card"
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "6px",
                              }}
                            >
                              <span className="rec-step">{rec.stepLabel}</span>
                              <span
                                style={{
                                  fontSize: "0.75rem",
                                  color: "var(--ink-muted)",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "3px",
                                }}
                              >
                                <Clock size={12} aria-hidden="true" />
                                {rec.readMinutes} 分钟
                              </span>
                            </div>
                            <div className="rec-book-title">{rec.title}</div>
                            <p className="rec-reason">{rec.reason}</p>
                            <div
                              style={{
                                display: "flex",
                                gap: "6px",
                                flexWrap: "wrap",
                                marginTop: "4px",
                              }}
                            >
                              <span className="badge badge-neutral">
                                {CATEGORY_META[rec.category]?.label}
                              </span>
                              <span
                                className={`badge badge-difficulty-${rec.difficulty}`}
                              >
                                {DIFFICULTY_META[rec.difficulty]?.label}
                              </span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            ))
          )}

          {sending && (
            <div className="chat-bubble-row assistant">
              <div className="chat-bubble assistant">
                AI 馆员正在为你翻找馆藏、规划学习顺序…
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              style={{
                padding: "10px 14px",
                borderRadius: "10px",
                background: "var(--accent-terracotta-soft)",
                color: "#8f3b1e",
                fontSize: "0.88rem",
              }}
            >
              {errorMsg}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form className="chat-composer" onSubmit={handleFormSubmit}>
          <input
            id="librarian-chat-input"
            type="text"
            className="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="例如：我是零基础行政，想用 AI 写活动方案、整理会议纪要…"
            disabled={sending}
          />
          <button
            id="librarian-send-btn"
            type="submit"
            className="btn btn-primary"
            disabled={sending || !input.trim()}
          >
            <Send size={16} aria-hidden="true" />
            <span>发送</span>
          </button>
        </form>
      </section>
    </div>
  );
}
