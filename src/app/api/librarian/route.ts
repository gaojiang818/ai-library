import { NextRequest, NextResponse } from "next/server";
import { askLibrarian, getActiveProviderMode } from "@/lib/ai/librarian";
import {
  addChatMessage,
  clearChatMessages,
  getBookBySlug,
  listBooks,
  listChatMessages,
} from "@/lib/db";

export async function GET() {
  try {
    const messages = listChatMessages(40);
    return NextResponse.json({
      messages,
      providerMode: getActiveProviderMode(),
    });
  } catch (error) {
    console.error("GET /api/librarian error:", error);
    return NextResponse.json({ error: "获取对话记录失败。" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      message?: string;
      focusBookSlug?: string;
    };

    const message = body.message?.trim();
    if (!message) {
      return NextResponse.json(
        { error: "请先输入你想问 AI 馆员的问题或学习目标。" },
        { status: 400 }
      );
    }

    const books = listBooks();
    const focusBook = body.focusBookSlug
      ? getBookBySlug(body.focusBookSlug)
      : null;

    const userMsg = addChatMessage({
      role: "user",
      content: message,
      providerMode: getActiveProviderMode(),
    });

    const result = await askLibrarian({
      message,
      books,
      focusBook,
    });

    const assistantMsg = addChatMessage({
      role: "assistant",
      content: result.reply,
      recommendations: result.recommendations,
      suggestedListTitle: result.suggestedListTitle,
      providerMode: result.providerMode,
    });

    return NextResponse.json({
      userMessage: userMsg,
      assistantMessage: assistantMsg,
      providerMode: result.providerMode,
    });
  } catch (error) {
    console.error("POST /api/librarian error:", error);
    return NextResponse.json(
      { error: "AI 馆员暂时忙碌，请稍后再试。" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    clearChatMessages();
    return NextResponse.json({ cleared: true });
  } catch (error) {
    console.error("DELETE /api/librarian error:", error);
    return NextResponse.json({ error: "清空对话失败。" }, { status: 500 });
  }
}
