import { NextRequest, NextResponse } from "next/server";
import { createBook, listBooks } from "@/lib/db";
import type { AccessTier, CategoryKey, Difficulty } from "@/lib/types";

const VALID_CATEGORIES = new Set<CategoryKey>([
  "basics",
  "prompt",
  "office",
  "writing",
  "roles",
  "nocode",
]);

const VALID_DIFFICULTIES = new Set<Difficulty>([
  "zero",
  "workplace",
  "efficiency",
]);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || "all";
    const difficulty = searchParams.get("difficulty") || "all";
    const query = searchParams.get("q") || "";
    const featuredOnly = searchParams.get("featured") === "1";

    const books = listBooks({ category, difficulty, query, featuredOnly });
    return NextResponse.json({ books });
  } catch (error) {
    console.error("GET /api/books error:", error);
    return NextResponse.json(
      { error: "读取馆藏列表失败，请稍后重试。" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      title?: string;
      subtitle?: string;
      author?: string;
      category?: CategoryKey;
      difficulty?: Difficulty;
      readMinutes?: number;
      audience?: string;
      summary?: string;
      contentText?: string;
      promptTitle?: string;
      promptBody?: string;
      tags?: string[];
      accessTier?: AccessTier;
      affiliateUrl?: string;
      featured?: boolean;
    };

    if (!body.title?.trim() || !body.summary?.trim()) {
      return NextResponse.json(
        { error: "书名和内容简介为必填项。" },
        { status: 400 }
      );
    }

    const category: CategoryKey = VALID_CATEGORIES.has(
      body.category as CategoryKey
    )
      ? (body.category as CategoryKey)
      : "basics";

    const difficulty: Difficulty = VALID_DIFFICULTIES.has(
      body.difficulty as Difficulty
    )
      ? (body.difficulty as Difficulty)
      : "zero";

    const paragraphs = (body.contentText || body.summary)
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    const promptTemplates =
      body.promptBody && body.promptBody.trim()
        ? [
            {
              title: body.promptTitle?.trim() || "实用提示词模板",
              scenario: "日常实操参考",
              prompt: body.promptBody.trim(),
            },
          ]
        : [];

    const created = createBook({
      title: body.title,
      subtitle: body.subtitle || body.summary.slice(0, 42),
      author: body.author || "AI 图书馆馆长",
      category,
      difficulty,
      readMinutes: body.readMinutes || 10,
      audience: body.audience || "零基础小白与职场入门读者",
      summary: body.summary,
      takeaways: [
        "零基础友好，用大白话讲清实操步骤",
        "紧贴日常办公与学习场景，读完即可直接上手",
      ],
      outline: [{ title: "01 核心导读与实战要点", summary: body.summary.slice(0, 50) }],
      sections: [{ heading: "精选正文导读", paragraphs }],
      promptTemplates,
      tags: Array.isArray(body.tags) ? body.tags : [],
      accessTier: body.accessTier === "member" ? "member" : "free",
      affiliateUrl: body.affiliateUrl || "",
      featured: Boolean(body.featured),
    });

    return NextResponse.json({ book: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/books error:", error);
    return NextResponse.json(
      { error: "新增书籍失败，请检查填写内容。" },
      { status: 500 }
    );
  }
}
