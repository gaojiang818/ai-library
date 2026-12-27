export type Difficulty = "zero" | "workplace" | "efficiency";

export type CategoryKey =
  | "basics"
  | "prompt"
  | "office"
  | "writing"
  | "roles"
  | "nocode";

export type AccessTier = "free" | "member";

export type ShelfStatus = "want" | "reading" | "done";

export interface BookOutlineItem {
  title: string;
  summary: string;
}

export interface PromptTemplate {
  title: string;
  scenario: string;
  prompt: string;
}

export interface BookSection {
  heading: string;
  paragraphs: string[];
  callout?: string;
}

export interface Book {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  category: CategoryKey;
  difficulty: Difficulty;
  readMinutes: number;
  coverTheme: "forest" | "terracotta" | "slate" | "ochre" | "plum" | "sage";
  audience: string;
  summary: string;
  takeaways: string[];
  outline: BookOutlineItem[];
  sections: BookSection[];
  promptTemplates: PromptTemplate[];
  tags: string[];
  accessTier: AccessTier;
  affiliateUrl: string;
  featured: boolean;
  createdAt: string;
}

export interface LearningPath {
  id: number;
  slug: string;
  title: string;
  description: string;
  targetAudience: string;
  estimatedDays: string;
  source: "curated" | "ai_generated";
  books: Array<{
    book: Book;
    stepOrder: number;
    reason: string;
  }>;
  createdAt: string;
}

export interface ShelfItem {
  id: number;
  bookId: number;
  status: ShelfStatus;
  notes: string;
  updatedAt: string;
  book: Book;
}

export interface LibrarianRecommendation {
  slug: string;
  title: string;
  category: CategoryKey;
  difficulty: Difficulty;
  readMinutes: number;
  reason: string;
  stepLabel: string;
}

export interface LibrarianChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  recommendations: LibrarianRecommendation[];
  suggestedListTitle?: string;
  providerMode?: string;
  createdAt: string;
}

export const CATEGORY_META: Record<
  CategoryKey,
  { label: string; shortDesc: string; theme: Book["coverTheme"] }
> = {
  basics: {
    label: "AI 零基础通识",
    shortDesc: "放下焦虑，用大白话搞懂 AI 能做什么、怎么选工具",
    theme: "forest",
  },
  prompt: {
    label: "提问与提示词",
    shortDesc: "掌握让 AI 真正听懂人话的提问技巧与万能公式",
    theme: "terracotta",
  },
  office: {
    label: "职场办公提效",
    shortDesc: "周报、会议纪要、PPT、Excel 与邮件的实战提速法",
    theme: "slate",
  },
  writing: {
    label: "文案与内容创作",
    shortDesc: "写出有温度、无“AI 味”的公众号、小红书与职场文案",
    theme: "ochre",
  },
  roles: {
    label: "行业场景实战",
    shortDesc: "运营、HR、行政、销售、教师等岗位的真实工作流",
    theme: "plum",
  },
  nocode: {
    label: "零代码 AI 助手",
    shortDesc: "一行代码不用写，亲手搭建个人知识库与小助手",
    theme: "sage",
  },
};

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; hint: string }
> = {
  zero: {
    label: "纯小白入门",
    hint: "零基础，10 分钟即可读懂",
  },
  workplace: {
    label: "职场实用",
    hint: "贴合上班高频场景，拿来即用",
  },
  efficiency: {
    label: "效率进阶",
    hint: "零代码串联流程，成倍省时间",
  },
};
