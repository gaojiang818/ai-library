import { NextRequest, NextResponse } from "next/server";
import { deleteBookById, getBookBySlug, getShelfItemByBookId } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const book = getBookBySlug(slug);
    if (!book) {
      return NextResponse.json({ error: "未找到该书籍资料。" }, { status: 404 });
    }
    const shelf = getShelfItemByBookId(book.id);
    return NextResponse.json({ book, shelf });
  } catch (error) {
    console.error("GET /api/books/[slug] error:", error);
    return NextResponse.json({ error: "获取书籍详情失败。" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const numericId = Number(slug);
    if (Number.isInteger(numericId) && numericId > 0) {
      const ok = deleteBookById(numericId);
      if (!ok) {
        return NextResponse.json({ error: "未找到要删除的书籍。" }, { status: 404 });
      }
      return NextResponse.json({ deleted: true });
    }

    const book = getBookBySlug(slug);
    if (!book) {
      return NextResponse.json({ error: "未找到要删除的书籍。" }, { status: 404 });
    }
    deleteBookById(book.id);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/books/[slug] error:", error);
    return NextResponse.json({ error: "删除书籍失败。" }, { status: 500 });
  }
}
