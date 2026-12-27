import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import type {
  AccessTier,
  Book,
  BookOutlineItem,
  BookSection,
  CategoryKey,
  Difficulty,
  LearningPath,
  LibrarianChatMessage,
  LibrarianRecommendation,
  PromptTemplate,
  ShelfItem,
  ShelfStatus,
} from "../types";
import { SEED_BOOKS, SEED_PATHS } from "./seed-data";

const globalForDb = globalThis as unknown as {
  __aiLibraryDb?: Database.Database;
};

function resolveDbPath(): string {
  const custom = process.env.DATABASE_PATH;
  if (custom) {
    return path.isAbsolute(custom)
      ? custom
      : path.join(/*turbopackIgnore: true*/ process.cwd(), custom);
  }
  return path.join(process.cwd(), "data", "ai-library.db");
}

function initSchema(db: Database.Database) {
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      author TEXT NOT NULL,
      category TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      read_minutes INTEGER NOT NULL DEFAULT 10,
      cover_theme TEXT NOT NULL DEFAULT 'forest',
      audience TEXT NOT NULL,
      summary TEXT NOT NULL,
      takeaways_json TEXT NOT NULL DEFAULT '[]',
      outline_json TEXT NOT NULL DEFAULT '[]',
      sections_json TEXT NOT NULL DEFAULT '[]',
      prompt_templates_json TEXT NOT NULL DEFAULT '[]',
      tags_json TEXT NOT NULL DEFAULT '[]',
      access_tier TEXT NOT NULL DEFAULT 'free',
      affiliate_url TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS learning_paths (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      target_audience TEXT NOT NULL,
      estimated_days TEXT NOT NULL DEFAULT '约 7 天',
      source TEXT NOT NULL DEFAULT 'curated',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS path_books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      path_id INTEGER NOT NULL,
      book_id INTEGER NOT NULL,
      step_order INTEGER NOT NULL,
      reason TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (path_id) REFERENCES learning_paths(id) ON DELETE CASCADE,
      FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS shelf_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      book_id INTEGER UNIQUE NOT NULL,
      status TEXT NOT NULL DEFAULT 'want',
      notes TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      recommendations_json TEXT NOT NULL DEFAULT '[]',
      suggested_list_title TEXT NOT NULL DEFAULT '',
      provider_mode TEXT NOT NULL DEFAULT 'mock',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  const countRow = db.prepare("SELECT COUNT(*) AS count FROM books").get() as {
    count: number;
  };

  if (countRow.count === 0) {
    seedInitialData(db);
  }
}

function seedInitialData(db: Database.Database) {
  const insertBook = db.prepare(`
    INSERT INTO books (
      slug, title, subtitle, author, category, difficulty, read_minutes,
      cover_theme, audience, summary, takeaways_json, outline_json,
      sections_json, prompt_templates_json, tags_json, access_tier,
      affiliate_url, featured
    ) VALUES (
      @slug, @title, @subtitle, @author, @category, @difficulty, @read_minutes,
      @cover_theme, @audience, @summary, @takeaways_json, @outline_json,
      @sections_json, @prompt_templates_json, @tags_json, @access_tier,
      @affiliate_url, @featured
    )
  `);

  const insertPath = db.prepare(`
    INSERT INTO learning_paths (slug, title, description, target_audience, estimated_days, source)
    VALUES (@slug, @title, @description, @target_audience, @estimated_days, 'curated')
  `);

  const insertPathBook = db.prepare(`
    INSERT INTO path_books (path_id, book_id, step_order, reason)
    VALUES (@path_id, @book_id, @step_order, @reason)
  `);

  const insertSetting = db.prepare(`
    INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)
  `);

  const transaction = db.transaction(() => {
    const slugToId = new Map<string, number>();

    for (const book of SEED_BOOKS) {
      const info = insertBook.run({
        slug: book.slug,
        title: book.title,
        subtitle: book.subtitle,
        author: book.author,
        category: book.category,
        difficulty: book.difficulty,
        read_minutes: book.readMinutes,
        cover_theme: book.coverTheme,
        audience: book.audience,
        summary: book.summary,
        takeaways_json: JSON.stringify(book.takeaways),
        outline_json: JSON.stringify(book.outline),
        sections_json: JSON.stringify(book.sections),
        prompt_templates_json: JSON.stringify(book.promptTemplates),
        tags_json: JSON.stringify(book.tags),
        access_tier: book.accessTier,
        affiliate_url: book.affiliateUrl,
        featured: book.featured ? 1 : 0,
      });
      slugToId.set(book.slug, Number(info.lastInsertRowid));
    }

    for (const lp of SEED_PATHS) {
      const pathInfo = insertPath.run({
        slug: lp.slug,
        title: lp.title,
        description: lp.description,
        target_audience: lp.targetAudience,
        estimated_days: lp.estimatedDays,
      });
      const pathId = Number(pathInfo.lastInsertRowid);
      lp.items.forEach((item, index) => {
        const bookId = slugToId.get(item.bookSlug);
        if (bookId) {
          insertPathBook.run({
            path_id: pathId,
            book_id: bookId,
            step_order: index + 1,
            reason: item.reason,
          });
        }
      });
    }

    // Seed two starter shelf items so "我的书架" feels immediately welcoming
    const firstId = slugToId.get("ai-first-lesson-for-beginners");
    const promptId = slugToId.get("prompt-formula-4-steps");
    if (firstId) {
      db.prepare(
        "INSERT OR IGNORE INTO shelf_items (book_id, status, notes) VALUES (?, ?, ?)"
      ).run(firstId, "reading", "先从这本建立整体概念，把 AI 当成超级实习生。");
    }
    if (promptId) {
      db.prepare(
        "INSERT OR IGNORE INTO shelf_items (book_id, status, notes) VALUES (?, ?, ?)"
      ).run(promptId, "want", "明天上班试一下 4 步万能提问公式。");
    }

    insertSetting.run("library_name", "AI 图书馆");
    insertSetting.run("membership_enabled", "false");
    insertSetting.run("v1_notice", "第一版全馆免费开放，专注零基础与职场 AI 入门");
  });

  transaction();
}

export function getDb(): Database.Database {
  if (!globalForDb.__aiLibraryDb) {
    const dbPath = resolveDbPath();
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const db = new Database(dbPath);
    initSchema(db);
    globalForDb.__aiLibraryDb = db;
  }
  return globalForDb.__aiLibraryDb;
}

interface BookRow {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  category: string;
  difficulty: string;
  read_minutes: number;
  cover_theme: string;
  audience: string;
  summary: string;
  takeaways_json: string;
  outline_json: string;
  sections_json: string;
  prompt_templates_json: string;
  tags_json: string;
  access_tier: string;
  affiliate_url: string;
  featured: number;
  created_at: string;
}

function safeParseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function mapBookRow(row: BookRow): Book {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    author: row.author,
    category: row.category as CategoryKey,
    difficulty: row.difficulty as Difficulty,
    readMinutes: row.read_minutes,
    coverTheme: (row.cover_theme || "forest") as Book["coverTheme"],
    audience: row.audience,
    summary: row.summary,
    takeaways: safeParseJson<string[]>(row.takeaways_json, []),
    outline: safeParseJson<BookOutlineItem[]>(row.outline_json, []),
    sections: safeParseJson<BookSection[]>(row.sections_json, []),
    promptTemplates: safeParseJson<PromptTemplate[]>(
      row.prompt_templates_json,
      []
    ),
    tags: safeParseJson<string[]>(row.tags_json, []),
    accessTier: (row.access_tier || "free") as AccessTier,
    affiliateUrl: row.affiliate_url || "",
    featured: Boolean(row.featured),
    createdAt: row.created_at,
  };
}

export function listBooks(filters?: {
  category?: string;
  difficulty?: string;
  query?: string;
  featuredOnly?: boolean;
}): Book[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: Record<string, string | number> = {};

  if (filters?.category && filters.category !== "all") {
    clauses.push("category = @category");
    params.category = filters.category;
  }
  if (filters?.difficulty && filters.difficulty !== "all") {
    clauses.push("difficulty = @difficulty");
    params.difficulty = filters.difficulty;
  }
  if (filters?.featuredOnly) {
    clauses.push("featured = 1");
  }
  if (filters?.query && filters.query.trim()) {
    clauses.push(
      "(title LIKE @q OR subtitle LIKE @q OR summary LIKE @q OR audience LIKE @q OR tags_json LIKE @q)"
    );
    params.q = `%${filters.query.trim()}%`;
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(
      `SELECT * FROM books ${where} ORDER BY featured DESC, id ASC`
    )
    .all(params) as BookRow[];

  return rows.map(mapBookRow);
}

export function getBookBySlug(slug: string): Book | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM books WHERE slug = ?")
    .get(slug) as BookRow | undefined;
  return row ? mapBookRow(row) : null;
}

export function createBook(input: {
  title: string;
  subtitle: string;
  author: string;
  category: CategoryKey;
  difficulty: Difficulty;
  readMinutes: number;
  coverTheme?: Book["coverTheme"];
  audience: string;
  summary: string;
  takeaways?: string[];
  outline?: BookOutlineItem[];
  sections?: BookSection[];
  promptTemplates?: PromptTemplate[];
  tags?: string[];
  accessTier?: AccessTier;
  affiliateUrl?: string;
  featured?: boolean;
}): Book {
  const db = getDb();
  const baseSlug =
    input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `book-${Date.now()}`;
  const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

  const info = db
    .prepare(
      `INSERT INTO books (
        slug, title, subtitle, author, category, difficulty, read_minutes,
        cover_theme, audience, summary, takeaways_json, outline_json,
        sections_json, prompt_templates_json, tags_json, access_tier,
        affiliate_url, featured
      ) VALUES (
        @slug, @title, @subtitle, @author, @category, @difficulty, @read_minutes,
        @cover_theme, @audience, @summary, @takeaways_json, @outline_json,
        @sections_json, @prompt_templates_json, @tags_json, @access_tier,
        @affiliate_url, @featured
      )`
    )
    .run({
      slug,
      title: input.title.trim(),
      subtitle: input.subtitle.trim(),
      author: input.author.trim() || "AI 图书馆馆长",
      category: input.category,
      difficulty: input.difficulty,
      read_minutes: Math.max(3, Math.min(120, Number(input.readMinutes) || 10)),
      cover_theme: input.coverTheme || "forest",
      audience: input.audience.trim() || "零基础小白与职场入门读者",
      summary: input.summary.trim(),
      takeaways_json: JSON.stringify(input.takeaways || []),
      outline_json: JSON.stringify(input.outline || []),
      sections_json: JSON.stringify(
        input.sections && input.sections.length > 0
          ? input.sections
          : [
              {
                heading: "核心导读",
                paragraphs: [input.summary.trim()],
              },
            ]
      ),
      prompt_templates_json: JSON.stringify(input.promptTemplates || []),
      tags_json: JSON.stringify(input.tags || []),
      access_tier: input.accessTier || "free",
      affiliate_url: input.affiliateUrl?.trim() || "",
      featured: input.featured ? 1 : 0,
    });

  const row = db
    .prepare("SELECT * FROM books WHERE id = ?")
    .get(Number(info.lastInsertRowid)) as BookRow;
  return mapBookRow(row);
}

export function deleteBookById(id: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM books WHERE id = ?").run(id);
  return res.changes > 0;
}

export function listLearningPaths(): LearningPath[] {
  const db = getDb();
  const pathRows = db
    .prepare(
      "SELECT * FROM learning_paths ORDER BY CASE WHEN source = 'curated' THEN 0 ELSE 1 END, id DESC"
    )
    .all() as Array<{
    id: number;
    slug: string;
    title: string;
    description: string;
    target_audience: string;
    estimated_days: string;
    source: string;
    created_at: string;
  }>;

  const getPathBooks = db.prepare(`
    SELECT pb.step_order, pb.reason, b.*
    FROM path_books pb
    JOIN books b ON b.id = pb.book_id
    WHERE pb.path_id = ?
    ORDER BY pb.step_order ASC
  `);

  return pathRows.map((p) => {
    const joinedRows = getPathBooks.all(p.id) as Array<
      BookRow & { step_order: number; reason: string }
    >;
    return {
      id: p.id,
      slug: p.slug,
      title: p.title,
      description: p.description,
      targetAudience: p.target_audience,
      estimatedDays: p.estimated_days,
      source: (p.source === "ai_generated" ? "ai_generated" : "curated") as
        | "curated"
        | "ai_generated",
      books: joinedRows.map((r) => ({
        book: mapBookRow(r),
        stepOrder: r.step_order,
        reason: r.reason,
      })),
      createdAt: p.created_at,
    };
  });
}

export function saveAiReadingPath(input: {
  title: string;
  description: string;
  targetAudience: string;
  items: Array<{ slug: string; reason: string }>;
}): LearningPath {
  const db = getDb();
  const slug = `ai-list-${Date.now().toString(36)}`;

  const transaction = db.transaction(() => {
    const info = db
      .prepare(
        `INSERT INTO learning_paths (slug, title, description, target_audience, estimated_days, source)
         VALUES (?, ?, ?, ?, ?, 'ai_generated')`
      )
      .run(
        slug,
        input.title.trim() || "AI 馆员定制学习书单",
        input.description.trim() || "由 AI 馆员根据你的学习需求专属定制。",
        input.targetAudience.trim() || "个人定制书单",
        `共 ${input.items.length} 篇精选`
      );
    const pathId = Number(info.lastInsertRowid);

    const findBook = db.prepare("SELECT id FROM books WHERE slug = ?");
    const insertItem = db.prepare(
      "INSERT INTO path_books (path_id, book_id, step_order, reason) VALUES (?, ?, ?, ?)"
    );

    input.items.forEach((item, index) => {
      const row = findBook.get(item.slug) as { id: number } | undefined;
      if (row) {
        insertItem.run(pathId, row.id, index + 1, item.reason);
      }
    });

    return pathId;
  });

  const newId = transaction();
  const all = listLearningPaths();
  return all.find((p) => p.id === newId) || all[0];
}

export function deleteLearningPath(id: number): boolean {
  const db = getDb();
  const res = db
    .prepare("DELETE FROM learning_paths WHERE id = ? AND source = 'ai_generated'")
    .run(id);
  return res.changes > 0;
}

export function listShelfItems(): ShelfItem[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
        s.id AS shelf_id,
        s.book_id,
        s.status,
        s.notes,
        s.updated_at,
        b.*
      FROM shelf_items s
      JOIN books b ON b.id = s.book_id
      ORDER BY s.updated_at DESC, s.id DESC`
    )
    .all() as Array<
    BookRow & {
      shelf_id: number;
      book_id: number;
      status: string;
      notes: string;
      updated_at: string;
    }
  >;

  return rows.map((r) => ({
    id: r.shelf_id,
    bookId: r.book_id,
    status: r.status as ShelfStatus,
    notes: r.notes || "",
    updatedAt: r.updated_at,
    book: mapBookRow(r),
  }));
}

export function getShelfItemByBookId(bookId: number): {
  status: ShelfStatus;
  notes: string;
} | null {
  const db = getDb();
  const row = db
    .prepare("SELECT status, notes FROM shelf_items WHERE book_id = ?")
    .get(bookId) as { status: string; notes: string } | undefined;
  return row ? { status: row.status as ShelfStatus, notes: row.notes } : null;
}

export function upsertShelfItem(input: {
  bookId: number;
  status: ShelfStatus;
  notes?: string;
}): void {
  const db = getDb();
  const existing = db
    .prepare("SELECT id, notes FROM shelf_items WHERE book_id = ?")
    .get(input.bookId) as { id: number; notes: string } | undefined;

  if (existing) {
    db.prepare(
      "UPDATE shelf_items SET status = ?, notes = ?, updated_at = datetime('now') WHERE book_id = ?"
    ).run(
      input.status,
      input.notes !== undefined ? input.notes : existing.notes,
      input.bookId
    );
  } else {
    db.prepare(
      "INSERT INTO shelf_items (book_id, status, notes, updated_at) VALUES (?, ?, ?, datetime('now'))"
    ).run(input.bookId, input.status, input.notes || "");
  }
}

export function removeShelfItem(bookId: number): boolean {
  const db = getDb();
  const res = db
    .prepare("DELETE FROM shelf_items WHERE book_id = ?")
    .run(bookId);
  return res.changes > 0;
}

export function listChatMessages(limit = 30): LibrarianChatMessage[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM (
         SELECT * FROM chat_messages ORDER BY id DESC LIMIT ?
       ) ORDER BY id ASC`
    )
    .all(limit) as Array<{
    id: number;
    role: string;
    content: string;
    recommendations_json: string;
    suggested_list_title: string;
    provider_mode: string;
    created_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    role: r.role === "user" ? "user" : "assistant",
    content: r.content,
    recommendations: safeParseJson<LibrarianRecommendation[]>(
      r.recommendations_json,
      []
    ),
    suggestedListTitle: r.suggested_list_title || undefined,
    providerMode: r.provider_mode || "mock",
    createdAt: r.created_at,
  }));
}

export function addChatMessage(input: {
  role: "user" | "assistant";
  content: string;
  recommendations?: LibrarianRecommendation[];
  suggestedListTitle?: string;
  providerMode?: string;
}): LibrarianChatMessage {
  const db = getDb();
  const info = db
    .prepare(
      `INSERT INTO chat_messages (role, content, recommendations_json, suggested_list_title, provider_mode)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      input.role,
      input.content,
      JSON.stringify(input.recommendations || []),
      input.suggestedListTitle || "",
      input.providerMode || "mock"
    );

  const row = db
    .prepare("SELECT * FROM chat_messages WHERE id = ?")
    .get(Number(info.lastInsertRowid)) as {
    id: number;
    role: string;
    content: string;
    recommendations_json: string;
    suggested_list_title: string;
    provider_mode: string;
    created_at: string;
  };

  return {
    id: row.id,
    role: row.role === "user" ? "user" : "assistant",
    content: row.content,
    recommendations: safeParseJson<LibrarianRecommendation[]>(
      row.recommendations_json,
      []
    ),
    suggestedListTitle: row.suggested_list_title || undefined,
    providerMode: row.provider_mode,
    createdAt: row.created_at,
  };
}

export function clearChatMessages(): void {
  const db = getDb();
  db.prepare("DELETE FROM chat_messages").run();
}

export function getLibraryStats() {
  const db = getDb();
  const bookCount = (
    db.prepare("SELECT COUNT(*) AS c FROM books").get() as { c: number }
  ).c;
  const pathCount = (
    db.prepare("SELECT COUNT(*) AS c FROM learning_paths").get() as { c: number }
  ).c;
  const shelfCount = (
    db.prepare("SELECT COUNT(*) AS c FROM shelf_items").get() as { c: number }
  ).c;
  const doneCount = (
    db
      .prepare("SELECT COUNT(*) AS c FROM shelf_items WHERE status = 'done'")
      .get() as { c: number }
  ).c;

  return { bookCount, pathCount, shelfCount, doneCount };
}
