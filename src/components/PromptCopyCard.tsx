"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { PromptTemplate } from "@/lib/types";

export function PromptCopyCard({
  template,
  index,
}: {
  template: PromptTemplate;
  index: number;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(template.prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy method if clipboard API is unavailable
      const ta = document.createElement("textarea");
      ta.value = template.prompt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="prompt-card">
      <div className="prompt-card-head">
        <div>
          <h3 className="prompt-card-title">{template.title}</h3>
          <p className="prompt-card-scenario">适用场景：{template.scenario}</p>
        </div>
        <button
          id={`copy-prompt-${index}`}
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => void handleCopy()}
        >
          {copied ? (
            <>
              <Check size={14} aria-hidden="true" />
              <span>已复制</span>
            </>
          ) : (
            <>
              <Copy size={14} aria-hidden="true" />
              <span>一键复制</span>
            </>
          )}
        </button>
      </div>
      <pre className="prompt-card-code">{template.prompt}</pre>
    </div>
  );
}
