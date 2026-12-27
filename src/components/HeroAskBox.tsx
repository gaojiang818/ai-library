"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";

const QUICK_SCENARIOS = [
  "我是纯小白，从哪开始学 AI？",
  "上班写周报、做 PPT 太费时间",
  "怎么提问才能让 AI 写出人话？",
  "我是 HR/行政，AI 能帮我做什么？",
];

export function HeroAskBox() {
  const router = useRouter();
  const [question, setQuestion] = useState("");

  function submitQuery(text: string) {
    const cleaned = text.trim();
    if (!cleaned) {
      router.push("/librarian");
      return;
    }
    router.push(`/librarian?q=${encodeURIComponent(cleaned)}`);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    submitQuery(question);
  }

  return (
    <div>
      <form className="hero-ask-form" onSubmit={handleSubmit}>
        <input
          id="hero-librarian-input"
          type="text"
          className="hero-ask-input"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="告诉 AI 馆员你的职业或困惑，为你推荐专属免费书单…"
          aria-label="向 AI 馆员提问"
        />
        <button
          id="hero-librarian-submit"
          type="submit"
          className="btn btn-primary"
        >
          <Sparkles size={16} aria-hidden="true" />
          <span>找书推荐</span>
          <ArrowRight size={15} aria-hidden="true" />
        </button>
      </form>

      <div className="hero-quick-prompts" aria-label="快捷提问示例">
        {QUICK_SCENARIOS.map((item, idx) => (
          <button
            key={item}
            id={`hero-chip-${idx}`}
            type="button"
            className="prompt-chip"
            onClick={() => submitQuery(item)}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
