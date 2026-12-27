import { NextRequest, NextResponse } from "next/server";
import { listShelfItems, removeShelfItem, upsertShelfItem } from "@/lib/db";
import type { ShelfStatus } from "@/lib/types";

const VALID_STATUS = new Set<ShelfStatus>(["want", "reading", "done"]);

export async function GET() {
  try {
    const items = listShelfItems();
    return NextResponse.json({ items });
  } catch (error) {
    console.error("GET /api/shelf error:", error);
    return NextResponse.json({ error: "读取我的书架失败。" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      bookId?: number;
      status?: ShelfStatus;
      notes?: string;
    };

    if (!body.bookId || !Number.isInteger(body.bookId)) {
      return NextResponse.json({ error: "缺少有效的书籍 ID。" }, { status: 400 });
    }

    const status: ShelfStatus = VALID_STATUS.has(body.status as ShelfStatus)
      ? (body.status as ShelfStatus)
      : "want";

    upsertShelfItem({
      bookId: body.bookId,
      status,
      notes: body.notes,
    });

    const items = listShelfItems();
    return NextResponse.json({ items });
  } catch (error) {
    console.error("POST /api/shelf error:", error);
    return NextResponse.json({ error: "更新书架失败。" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const bookId = Number(searchParams.get("bookId"));
    if (!Number.isInteger(bookId) || bookId <= 0) {
      return NextResponse.json({ error: "缺少有效的书籍 ID。" }, { status: 400 });
    }
    removeShelfItem(bookId);
    const items = listShelfItems();
    return NextResponse.json({ items });
  } catch (error) {
    console.error("DELETE /api/shelf error:", error);
    return NextResponse.json({ error: "移出书架失败。" }, { status: 500 });
  }
}
