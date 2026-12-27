import { NextRequest, NextResponse } from "next/server";
import {
  deleteLearningPath,
  listLearningPaths,
  saveAiReadingPath,
} from "@/lib/db";

export async function GET() {
  try {
    const paths = listLearningPaths();
    return NextResponse.json({ paths });
  } catch (error) {
    console.error("GET /api/paths error:", error);
    return NextResponse.json({ error: "读取学习路线失败。" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      title?: string;
      description?: string;
      targetAudience?: string;
      items?: Array<{ slug: string; reason: string }>;
    };

    if (!body.items || body.items.length === 0) {
      return NextResponse.json(
        { error: "书单里至少需要包含一本书。" },
        { status: 400 }
      );
    }

    const saved = saveAiReadingPath({
      title: body.title || "AI 馆员定制书单",
      description:
        body.description || "由 AI 馆员根据你的学习场景和目标专属定制。",
      targetAudience: body.targetAudience || "个人定制书单",
      items: body.items,
    });

    return NextResponse.json({ path: saved }, { status: 201 });
  } catch (error) {
    console.error("POST /api/paths error:", error);
    return NextResponse.json({ error: "保存学习书单失败。" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "无效的书单 ID。" }, { status: 400 });
    }
    const ok = deleteLearningPath(id);
    if (!ok) {
      return NextResponse.json(
        { error: "未找到可删除的定制书单。" },
        { status: 404 }
      );
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/paths error:", error);
    return NextResponse.json({ error: "删除书单失败。" }, { status: 500 });
  }
}
